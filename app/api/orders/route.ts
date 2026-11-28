import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const customerRegion = String(body.customerRegion ?? "").trim();
    const customerAddress = String(body.customerAddress ?? "").trim();
    const comment = String(body.comment ?? "").trim();
    const productId = String(body.productId ?? "").trim();
    const productName = String(body.productName ?? "").trim();
    const productPrice = Number(body.productPrice ?? 0);

    if (!customerName || !customerPhone || !productName) {
      return NextResponse.json(
        { error: "Ism, telefon va mahsulot majburiy" },
        { status: 400 },
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error("Supabase environment variables are missing");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase
      .from("orders")
      .insert([
        {
          product_id: productId || null,
          product_name: productName,
          product_price: productPrice,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_region: customerRegion || null,
          customer_address: customerAddress || null,
          comment: comment || null,
          status: "new",
        },
      ])
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    let telegramSent = false;

    if (botToken && chatId) {
      const text = [
        "<b>Yangi buyurtma - WristWatch.uz</b>",
        `\n`,
        `<b>Buyurtma:</b> #${String(data.id).slice(0, 8).toUpperCase()}`,
        `<b>Mahsulot:</b> ${productName}`,
        `<b>Narx:</b> ${productPrice.toLocaleString("uz-UZ")} so'm`,
        `<b>Mijoz:</b> ${customerName}`,
        `<b>Telefon:</b> ${customerPhone}`,
        customerRegion ? `<b>Hudud:</b> ${customerRegion}` : "",
        customerAddress ? `<b>Manzil:</b> ${customerAddress}` : "",
        comment ? `<b>Izoh:</b> ${comment}` : "",
      ]
        .filter(Boolean)
        .join("\n");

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
    }

    return NextResponse.json({ ok: true, id: data.id, telegramSent });
  } catch (error) {
    console.error("Order API failed:", error);
    const message =
      error && typeof error === "object" && "message" in error
        ? String(error.message)
        : error instanceof Error
          ? error.message
          : "Buyurtmani saqlab bo'lmadı";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
