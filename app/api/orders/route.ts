import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const customerRegion = String(body.customerRegion ?? "").trim();
    const customerAddress = String(body.customerAddress ?? "").trim();
    const comment = String(body.comment ?? "").trim();
    const productId = String(body.productId ?? "").trim();

    if (
      !customerName ||
      customerName.length > 100 ||
      !customerPhone ||
      customerPhone.length > 30 ||
      !productId ||
      customerRegion.length > 100 ||
      customerAddress.length > 300 ||
      comment.length > 1000
    ) {
      return NextResponse.json(
        { error: "Buyurtma ma'lumotlari noto'g'ri yoki juda uzun" },
        { status: 400 },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data: product, error: productError } = await supabase
      .from("products")
      .select("id, name_uz, price, in_stock")
      .eq("id", productId)
      .single();

    if (productError || !product || !product.in_stock) {
      return NextResponse.json(
        { error: "Mahsulot hozirda sotuvda emas" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("orders")
      .insert([
        {
          product_id: productId,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_region: customerRegion || null,
          customer_address: customerAddress || null,
          comment: comment || null,
        },
      ])
      .select("id, product_name, product_price")
      .single();

    if (error) {
      throw error;
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    let telegramSent = false;

    if (botToken && chatId) {
      const productName = escapeTelegramHtml(data.product_name);
      const productPrice = Number(data.product_price);
      const text = [
        "<b>Yangi buyurtma - WristWatch.uz</b>",
        `\n`,
        `<b>Buyurtma:</b> #${String(data.id).slice(0, 8).toUpperCase()}`,
        `<b>Mahsulot:</b> ${productName}`,
        `<b>Narx:</b> ${productPrice.toLocaleString("uz-UZ")} so'm`,
        `<b>Mijoz:</b> ${escapeTelegramHtml(customerName)}`,
        `<b>Telefon:</b> ${escapeTelegramHtml(customerPhone)}`,
        customerRegion
          ? `<b>Hudud:</b> ${escapeTelegramHtml(customerRegion)}`
          : "",
        customerAddress
          ? `<b>Manzil:</b> ${escapeTelegramHtml(customerAddress)}`
          : "",
        comment ? `<b>Izoh:</b> ${escapeTelegramHtml(comment)}` : "",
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
        console.error("Telegram notification request failed:", error);
      }
    }

    return NextResponse.json({ ok: true, id: data.id, telegramSent });
  } catch (error) {
    console.error("Order API failed:", error);
    return NextResponse.json(
      { error: "Buyurtmani saqlab bo'lmadi. Iltimos, keyinroq urinib ko'ring." },
      { status: 500 },
    );
  }
}
