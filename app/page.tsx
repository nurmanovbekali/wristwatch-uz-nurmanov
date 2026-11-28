"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name_uz: string;
  name_ru?: string;
  description_uz?: string;
  price: number;
  old_price?: number;
  category?: string;
  image_url?: string;
  images?: string[];
  in_stock?: boolean;
  featured?: boolean;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("in_stock", true)
          .order("created_at", { ascending: false });
        if (!active) return;
        if (error) {
          setCatalogError(`Katalogni yuklab bo'lmadi: ${error.message}`);
          setProducts([]);
        } else {
          setCatalogError("");
          setProducts(data ?? []);
        }
      } catch (loadError) {
        if (!active) return;
        setCatalogError(
          loadError instanceof Error
            ? `Katalogni yuklab bo'lmadi: ${loadError.message}`
            : "Katalogni yuklab bo'lmadi.",
        );
        setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadProducts();
    return () => {
      active = false;
    };
  }, [catalogRefresh]);

  async function submitOrderForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selected.id,
          customerName: form.get("name"),
          customerPhone: form.get("phone"),
          customerRegion: form.get("region"),
          customerAddress: form.get("address"),
          comment: form.get("comment"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Buyurtmani yuborib bo'lmadi");
        return;
      }
      setMessage(
        result.telegramSent
          ? "Buyurtma qabul qilindi va Telegramga yuborildi."
          : "Buyurtma qabul qilindi.",
      );
    } catch (requestError) {
      setMessage(
        requestError instanceof Error
          ? `Tarmoq xatosi: ${requestError.message}`
          : "Buyurtmani yuborishda tarmoq xatosi yuz berdi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <header className="nav">
        <a className="brand" href="#">WRISTWATCH.UZ</a>
        <a className="admin-link" href="/admin">Admin</a>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">Premium qo&apos;l soatlari</p>
          <h1>Vaqtni his qiling.<br />Uslubni tanlang.</h1>
          <p className="hero-copy">
            Har bir detalga g&apos;amxo&apos;rlik bilan tanlangan klassik va zamonaviy modellarning to&apos;plami.
          </p>
        </div>
      </section>

      <section className="catalog" id="catalog">
        <div className="section-heading">
          <p className="eyebrow">Katalog</p>
          <h2>Tanlangan modellar</h2>
        </div>

        {loading ? (
          <p className="muted">Yuklanmoqda...</p>
        ) : catalogError ? (
          <div>
            <p className="notice" role="alert">{catalogError}</p>
            <button className="secondary-button" onClick={() => { setCatalogError(""); setLoading(true); setCatalogRefresh((current) => current + 1); }}>
              Qayta urinish
            </button>
          </div>
        ) : products.length === 0 ? (
          <p className="muted">Hozircha mahsulot yo&apos;q.</p>
        ) : (
          <div className="products">
            {products.map((product) => (
              <article className="product" key={product.id}>
                {product.image_url ? (
                  <Image
                    src={product.image_url}
                    alt={product.name_uz}
                    width={600}
                    height={600}
                    unoptimized
                  />
                ) : (
                  <div className="product-placeholder">WRISTWATCH</div>
                )}
                <div className="product-info">
                  <p className="category">{product.category || "Classic"}</p>
                  <h3>{product.name_uz}</h3>
                  {product.description_uz && <p>{product.description_uz}</p>}
                  {product.old_price && product.old_price > product.price && (
                    <del className="product-old-price">{product.old_price.toLocaleString("uz-UZ")} so&apos;m</del>
                  )}
                  <strong>{product.price.toLocaleString("uz-UZ")} so&apos;m</strong>
                  <button onClick={() => { setSelected(product); setMessage(""); }}>
                    Buyurtma berish
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selected && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <form className="order-modal" onSubmit={submitOrderForm}>
            <button
              type="button"
              className="close"
              onClick={() => setSelected(null)}
              aria-label="Yopish"
            >
              ×
            </button>
            <p className="eyebrow">Tez buyurtma</p>
            <h2>{selected.name_uz}</h2>
            <strong className="modal-price">
              {selected.price.toLocaleString("uz-UZ")} so&apos;m
            </strong>
            <label>Ismingiz
              <input name="name" required />
            </label>
            <label>Telefon raqamingiz
              <input name="phone" required placeholder="+998..." />
            </label>
            <label>Hudud
              <input name="region" />
            </label>
            <label>Manzil
              <input name="address" />
            </label>
            <label>Izoh
              <textarea name="comment" rows={3} />
            </label>
            {message && <p className="notice">{message}</p>}
            <button className="submit" disabled={submitting}>
              {submitting ? "Yuborilmoqda..." : "Buyurtmani yuborish"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
