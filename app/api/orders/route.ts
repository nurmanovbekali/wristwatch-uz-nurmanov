import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

const MAX_ORDER_BODY_BYTES = 8 * 1024;

class OrderRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const telegramHtmlEscapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeTelegramHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) => telegramHtmlEscapes[character],
  );
}

async function readOrderPayload(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!/^application\/json(?:\s*;|$)/i.test(contentType)) {
    throw new OrderRequestError("So'rov formati noto'g'ri.", 400);
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && !/^\d+$/.test(contentLength)) {
    throw new OrderRequestError("So'rov formati noto'g'ri.", 400);
  }
  if (contentLength && Number(contentLength) > MAX_ORDER_BODY_BYTES) {
    throw new OrderRequestError(
      "So'rov hajmi ruxsat etilgan chegaradan oshdi.",
      413,
    );
  }

  const reader = request.body?.getReader();
  if (!reader) {
    throw new OrderRequestError("So'rov formati noto'g'ri.", 400);
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_ORDER_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new OrderRequestError(
          "So'rov hajmi ruxsat etilgan chegaradan oshdi.",
          413,
        );
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new OrderRequestError("So'rov formati noto'g'ri.", 400);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new OrderRequestError("So'rov formati noto'g'ri.", 400);
  }

  const body = parsed as Record<string, unknown>;
  const readField = (
    key: string,
    maxLength: number,
    required = false,
    minLength = 0,
  ) => {
    const value = body[key];
    if (value == null && !required) return "";
    if (typeof value !== "string") return null;
    const normalized = value.trim();
    if (
      normalized.length > maxLength ||
      (required && normalized.length < minLength)
    ) {
      return null;
    }
    return normalized;
  };

  const customerName = readField("customerName", 100, true, 1);
  const customerPhone = readField("customerPhone", 40, true, 5);
  const customerRegion = readField("customerRegion", 100);
  const customerAddress = readField("customerAddress", 300);
  const comment = readField("comment", 1000);
  const productId = readField("productId", 128, true, 1);

  if (
    customerName === null ||
    customerPhone === null ||
    customerRegion === null ||
    customerAddress === null ||
    comment === null ||
    productId === null
  ) {
    throw new OrderRequestError("Buyurtma ma'lumotlari noto'g'ri.", 400);
  }

  return {
    customerName,
    customerPhone,
    customerRegion,
    customerAddress,
    comment,
    productId,
  };
}

export async function POST(request: NextRequest) {
  let payload: Awaited<ReturnType<typeof readOrderPayload>>;
  try {
    payload = await readOrderPayload(request);
  } catch (error) {
    if (error instanceof OrderRequestError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("Order request could not be read");
    return NextResponse.json(
      { error: "So'rovni qayta ishlashda xatolik yuz berdi." },
      { status: 400 },
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Order API is missing its Supabase public configuration");
    return NextResponse.json(
      { error: "Buyurtmani saqlab bo'lmadi." },
      { status: 500 },
    );
  }

  let order: { product_name: string; product_price: number };
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("name_uz, price")
      .eq("id", payload.productId)
      .eq("in_stock", true)
      .maybeSingle();

    if (productError) {
      console.error("Order product lookup failed", {
        code: productError.code ?? "unknown",
      });
      return NextResponse.json(
        { error: "Buyurtmani saqlab bo'lmadi." },
        { status: 500 },
      );
    }
    if (
      !product ||
      typeof product.name_uz !== "string" ||
      product.name_uz.length === 0 ||
      !Number.isFinite(Number(product.price))
    ) {
      return NextResponse.json(
        { error: "Tanlangan mahsulot mavjud emas." },
        { status: 400 },
      );
    }

    const { error } = await supabase
      .from("orders")
      .insert([
        {
          product_id: payload.productId,
          customer_name: payload.customerName,
          customer_phone: payload.customerPhone,
          customer_region: payload.customerRegion || null,
          customer_address: payload.customerAddress || null,
          comment: payload.comment || null,
        },
      ]);

    if (error) {
      console.error("Order insert failed", { code: error.code ?? "unknown" });
      return NextResponse.json(
        { error: "Buyurtmani saqlab bo'lmadi." },
        { status: 500 },
      );
    }
    order = {
      product_name: product.name_uz,
      product_price: Number(product.price),
    };
  } catch {
    console.error("Order persistence failed");
    return NextResponse.json(
      { error: "Buyurtmani saqlab bo'lmadi." },
      { status: 500 },
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  let telegramSent = false;

  if (botToken && chatId) {
    const productName = escapeTelegramHtml(order.product_name);
    const text = [
      "<b>Yangi buyurtma - WristWatch.uz</b>",
      "\n",
      `<b>Mahsulot:</b> ${productName}`,
      `<b>Narx:</b> ${order.product_price.toLocaleString("uz-UZ")} so'm`,
      `<b>Mijoz:</b> ${escapeTelegramHtml(payload.customerName)}`,
      `<b>Telefon:</b> ${escapeTelegramHtml(payload.customerPhone)}`,
      payload.customerRegion
        ? `<b>Hudud:</b> ${escapeTelegramHtml(payload.customerRegion)}`
        : "",
      payload.customerAddress
        ? `<b>Manzil:</b> ${escapeTelegramHtml(payload.customerAddress)}`
        : "",
      payload.comment ? `<b>Izoh:</b> ${escapeTelegramHtml(payload.comment)}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const telegramResponse = await fetch(
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: "HTML",
          }),
          cache: "no-store",
          signal: AbortSignal.timeout(8_000),
        },
      );
      telegramSent = telegramResponse.ok;
      if (!telegramSent) {
        console.error(
          "Telegram notification failed with status:",
          telegramResponse.status,
        );
      }
    } catch (error) {
      console.error(
        "Telegram notification request failed",
        error instanceof Error ? { name: error.name } : { name: "unknown" },
      );
    }
  } else {
    console.error("Telegram notification is not configured");
  }

  return NextResponse.json({ ok: true, telegramSent });
}
