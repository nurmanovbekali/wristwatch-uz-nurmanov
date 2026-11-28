"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import ScrollWatchStory from "@/components/ScrollWatchStory";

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
  brand?: string;
  movement?: string;
  case_material?: string;
  strap?: string;
  water_resistance?: string;
  case_size?: string;
  warranty?: string;
};

type SortOrder = "featured" | "price-asc" | "price-desc" | "newest";

function formatPrice(price: number) {
  return `${Number(price).toLocaleString("uz-UZ")} so'm`;
}

function isTestProduct(product: Product) {
  return /^test(?:\s|[-_0-9])/i.test(product.name_uz.trim());
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [catalogRefresh, setCatalogRefresh] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Barchasi");
  const [sortOrder, setSortOrder] = useState<SortOrder>("featured");
  const [submitting, setSubmitting] = useState(false);
  const [orderMessage, setOrderMessage] = useState("");
  const [orderSent, setOrderSent] = useState(false);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [isMobileVideo, setIsMobileVideo] = useState<boolean | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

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
          setProducts((data ?? []).filter((product) => !isTestProduct(product)));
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

  useEffect(() => {
    const mobileViewport = window.matchMedia("(max-width: 700px)");
    const updateViewport = () => setIsMobileVideo(mobileViewport.matches);
    updateViewport();
    mobileViewport.addEventListener("change", updateViewport);
    return () => mobileViewport.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video || isMobileVideo === null) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      if (reducedMotion.matches) {
        video.pause();
      } else {
        void video.play().catch((playError: unknown) => {
          if (playError instanceof DOMException && playError.name === "AbortError") {
            return;
          }
          console.error("Hero video could not start:", playError);
        });
      }
    };

    updateMotionPreference();
    reducedMotion.addEventListener("change", updateMotionPreference);
    return () => reducedMotion.removeEventListener("change", updateMotionPreference);
  }, [isMobileVideo]);

  const categories = useMemo(
    () => [
      "Barchasi",
      ...new Set(
        products
          .map((product) => product.category?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    const matches = products.filter((product) => {
      const matchesCategory = category === "Barchasi" || product.category === category;
      const searchable = [
        product.name_uz,
        product.name_ru ?? "",
        product.brand ?? "",
        product.category ?? "",
        product.description_uz ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase();
      return matchesCategory && (!query || searchable.includes(query));
    });

    return [...matches].sort((a, b) => {
      if (sortOrder === "price-asc") return a.price - b.price;
      if (sortOrder === "price-desc") return b.price - a.price;
      if (sortOrder === "featured") {
        return Number(b.featured) - Number(a.featured);
      }
      return 0;
    });
  }, [category, products, search, sortOrder]);

  const heroProduct = products.find((product) => product.featured) ?? products[0];

  function openProduct(product: Product, order = false) {
    setSelected(product);
    setShowOrderForm(order);
    setOrderMessage("");
    setOrderSent(false);
  }

  function closeProduct() {
    if (submitting) return;
    setSelected(null);
    setShowOrderForm(false);
  }

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        setSelected(null);
        setShowOrderForm(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("dialog-open");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("dialog-open");
    };
  }, [selected, submitting]);

  async function submitOrderForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || submitting) return;
    setSubmitting(true);
    setOrderMessage("");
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
        setOrderMessage(result.error || "Buyurtmani yuborib bo'lmadi");
        return;
      }
      setOrderSent(true);
      setOrderMessage("Buyurtmangiz qabul qilindi. Tez orada siz bilan bog‘lanamiz.");
    } catch (requestError) {
      setOrderMessage(
        requestError instanceof Error
          ? `Tarmoq xatosi: ${requestError.message}`
          : "Buyurtmani yuborishda tarmoq xatosi yuz berdi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="storefront">
      <header className="site-nav">
        <a className="site-brand" href="#" aria-label="WristWatch.uz bosh sahifa">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="13.25" />
              <path d="M16 8v8l5 3" />
              <path d="M11 1.75h10M11 30.25h10" />
            </svg>
          </span>
          <span>WRISTWATCH<span className="brand-dot">.</span>UZ</span>
        </a>
        <nav className="primary-nav" aria-label="Asosiy menyu">
          <a href="#catalog">Katalog</a>
          <a href="#promise">Biz haqimizda</a>
          <a href="#contact">Aloqa</a>
        </nav>
        <div className="nav-actions">
          <a className="nav-admin" href="/admin">Admin</a>
          <a className="nav-cta" href="#catalog">
            Modellarni ko&apos;rish <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Vaqtga munosabat — bu uslub</p>
          <h1 id="hero-title">Vaqt o‘tadi.<br /><em>Uslub qoladi.</em></h1>
          <p className="hero-description">
            Har bir lahzaga yarashadigan, did bilan tanlangan qo‘l soatlari.
            Sizga mos modelni toping — qolganini biz hal qilamiz.
          </p>
          <div className="hero-actions">
            <a className="button button-dark" href="#catalog">Kolleksiyani ko‘rish <span aria-hidden="true">↓</span></a>
            <a className="text-link" href="#promise">Biz haqimizda <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-assurance">
            <span className="assurance-stars" aria-label="Besh yulduz">★★★★★</span>
            <span>Har bir tanlov — bizning e’tiborimiz bilan</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-image-frame">
            <video
              key={isMobileVideo === null ? "initial" : isMobileVideo ? "mobile" : "desktop"}
              ref={heroVideoRef}
              className="hero-product-video"
              src={
                isMobileVideo === null
                  ? undefined
                  : isMobileVideo
                    ? "/intro-m.mp4"
                    : "/intro.mp4"
              }
              muted
              loop
              playsInline
              preload="none"
              poster={
                isMobileVideo
                  ? "/intro-m-poster.jpg"
                  : "/intro-poster.jpg"
              }
              aria-label="Soat mexanizmining sokin, yaqin tasviri"
            />
          </div>
          <div className="hero-caption">
            <span className="caption-index">01 / TANLOV</span>
            <div className="hero-caption-product">
              <span>{heroProduct?.category || "YANGI KOLLEKSIYA"}</span>
              <strong>{heroProduct?.name_uz || "Sizga mos vaqt."}</strong>
            </div>
            {heroProduct && (
              <button
                className="hero-discover"
                onClick={() => openProduct(heroProduct)}
                aria-label={`${heroProduct.name_uz} haqida`}
              >
                ↗
              </button>
            )}
          </div>
          <span className="hero-side-note">TOSHKENT · O‘ZBEKISTON</span>
        </div>
        <a className="scroll-cue" href="#catalog"><span /> Pastga aylantiring</a>
      </section>

      <ScrollWatchStory />

      <section className="service-strip" aria-label="Xizmatlarimiz">
        <div><span className="service-icon">01</span><p><strong>Did bilan tanlov</strong><span>Har bir model sinchiklab tanlanadi</span></p></div>
        <div><span className="service-icon">02</span><p><strong>Ishonchli sifat</strong><span>Har detalda sifatga e’tibor</span></p></div>
        <div><span className="service-icon">03</span><p><strong>Oson buyurtma</strong><span>Buyurtma qoldiring, bog‘lanamiz</span></p></div>
      </section>

      <section className="catalog-section" id="catalog">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> WristWatch tanlovi</p>
            <h2>Har lahzaga<br /><em>o‘z modeli.</em></h2>
          </div>
          <p className="catalog-intro">
            Kundalik soddalikdan o‘zgacha lahzalargacha — o‘zingizga mos
            xarakterdagi soat shu yerda.
          </p>
        </div>

        {loading ? (
          <div className="catalog-loading" aria-live="polite">
            <span className="loading-spinner" /> Modellar yuklanmoqda
          </div>
        ) : catalogError ? (
          <div className="catalog-error">
            <p className="notice" role="alert">{catalogError}</p>
            <button className="button button-outline" onClick={() => {
              setCatalogError("");
              setLoading(true);
              setCatalogRefresh((current) => current + 1);
            }}>Qayta urinish</button>
          </div>
        ) : products.length === 0 ? (
          <div className="catalog-empty">
            <span className="empty-watch" aria-hidden="true">◷</span>
            <h3>Yangi kolleksiya tayyorlanmoqda</h3>
            <p>Tez orada sizga yoqadigan modellar bilan qaytamiz.</p>
          </div>
        ) : (
          <>
            <div className="catalog-controls">
              <div className="category-list" role="group" aria-label="Kategoriya bo‘yicha tanlash">
                {categories.map((item) => (
                  <button
                    className={`category-chip${category === item ? " selected" : ""}`}
                    key={item}
                    onClick={() => setCategory(item)}
                    aria-pressed={category === item}
                  >{item}</button>
                ))}
              </div>
              <div className="catalog-tools">
                <label className="search-field">
                  <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.75" cy="8.75" r="5.75" /><path d="m13 13 4 4" /></svg>
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Model qidirish" aria-label="Model qidirish" />
                  {search && <button aria-label="Qidiruvni tozalash" onClick={() => setSearch("")}>×</button>}
                </label>
                <label className="sort-field">
                  <span>Saralash</span>
                  <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)} aria-label="Narx bo‘yicha saralash">
                    <option value="featured">Tavsiya etilgan</option>
                    <option value="price-asc">Narx: arzondan</option>
                    <option value="price-desc">Narx: qimmatdan</option>
                    <option value="newest">Yangi kelganlar</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="catalog-result-line">
              <span>{filteredProducts.length} ta model</span>
              {(search || category !== "Barchasi") && (
                <button onClick={() => { setSearch(""); setCategory("Barchasi"); }}>Filtrlarni tozalash <span>×</span></button>
              )}
            </div>
            {filteredProducts.length === 0 ? (
              <div className="catalog-empty search-empty">
                <h3>Bu qidiruvda model topilmadi</h3>
                <p>Boshqa so‘z yoki kategoriya bilan qidirib ko‘ring.</p>
                <button className="button button-outline" onClick={() => { setSearch(""); setCategory("Barchasi"); }}>Barcha modellarni ko‘rish</button>
              </div>
            ) : (
              <div className="product-grid">
                {filteredProducts.map((product, index) => (
                  <article className="product-card" key={product.id} style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}>
                    <button className="product-image-button" onClick={() => openProduct(product)} aria-label={`${product.name_uz} tafsilotlari`}>
                      <div className="product-image-wrap">
                        {product.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product.name_uz}
                            width={640}
                            height={640}
                            unoptimized
                          />
                        ) : (
                          <div className="product-placeholder"><span>WW</span><small>WRISTWATCH.UZ</small></div>
                        )}
                        {product.featured && <span className="product-badge">Tavsiya qilamiz</span>}
                        {product.old_price && product.old_price > product.price && (
                          <span className="sale-badge">−{Math.round((1 - product.price / product.old_price) * 100)}%</span>
                        )}
                        <span className="quick-view">Ko‘rish <span>↗</span></span>
                      </div>
                    </button>
                    <div className="product-card-info">
                      <div className="product-card-meta"><span>{product.category || "Kolleksiya"}</span>{product.brand && <span>{product.brand}</span>}</div>
                      <button className="product-name" onClick={() => openProduct(product)}>{product.name_uz}</button>
                      <div className="product-price-row">
                        <strong>{formatPrice(product.price)}</strong>
                        {product.old_price && product.old_price > product.price && <del>{formatPrice(product.old_price)}</del>}
                        <button className="product-add" onClick={() => openProduct(product, true)} aria-label={`${product.name_uz} buyurtma berish`}>↗</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <section className="brand-promise" id="promise">
        <div className="promise-ornament" aria-hidden="true">
          <svg viewBox="0 0 300 300" fill="none">
            <circle cx="150" cy="150" r="122" />
            <circle cx="150" cy="150" r="104" />
            <path d="M150 76v74l49 29" />
            <path d="M150 56v8m0 172v8m94-94h-8m-172 0h-8" />
            <path d="M122 18h56m-56 264h56" />
          </svg>
        </div>
        <div className="promise-copy">
          <p className="eyebrow"><span className="eyebrow-dot" /> Bizning qarashimiz</p>
          <h2>Yaxshi soat.<br /><em>Yaxshi his.</em></h2>
          <p>
            Soat — shunchaki vaqtni ko‘rsatmaydi. U sizning kuningizga,
            uslubingizga va esda qoladigan lahzalaringizga hamroh bo‘ladi.
            Biz aynan shu tuyg‘uni tanlaymiz.
          </p>
          <a className="text-link" href="#catalog">O‘zingizga mosini toping <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="contact-banner" id="contact">
        <div>
          <p className="eyebrow">Savolingiz bormi?</p>
          <h2>Yaxshi tanlov<br /><em>suhbatdan boshlanadi.</em></h2>
        </div>
        <a className="button button-light" href="https://t.me/wristwatch.uz" target="_blank" rel="noreferrer">
          Telegram orqali yozing <span aria-hidden="true">↗</span>
        </a>
        <span className="contact-glow" aria-hidden="true" />
      </section>

      <footer className="site-footer">
        <a className="site-brand footer-brand" href="#" aria-label="WristWatch.uz bosh sahifa">
          <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="13.25" /><path d="M16 8v8l5 3" /><path d="M11 1.75h10M11 30.25h10" /></svg></span>
          <span>WRISTWATCH<span className="brand-dot">.</span>UZ</span>
        </a>
        <span>Vaqtga munosabat — bu uslub.</span>
        <div><a href="#catalog">Katalog</a><a href="https://t.me/wristwatch.uz" target="_blank" rel="noreferrer">Telegram ↗</a></div>
        <small>© {new Date().getFullYear()} WristWatch.uz</small>
      </footer>

      {selected && (
        <div
          className="product-dialog-backdrop"
          role="presentation"
          onMouseDown={(event) => { if (event.target === event.currentTarget) closeProduct(); }}
        >
          <section className="product-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-product-name">
            <button type="button" className="dialog-close" onClick={closeProduct} aria-label="Yopish">×</button>
            <div className="dialog-product-image">
              {selected.image_url ? (
                <Image src={selected.image_url} alt={selected.name_uz} width={760} height={760} unoptimized />
              ) : <div className="product-placeholder"><span>WW</span><small>WRISTWATCH.UZ</small></div>}
            </div>
            <div className="dialog-product-content">
              <p className="eyebrow"><span className="eyebrow-dot" /> {selected.category || "WristWatch tanlovi"}</p>
              {orderSent ? (
                <div className="order-success" role="status">
                  <span className="success-check">✓</span>
                  <h2>Rahmat!</h2>
                  <p>{orderMessage}</p>
                  <button className="button button-dark" onClick={closeProduct}>Davom etish</button>
                </div>
              ) : showOrderForm ? (
                <>
                  <button className="dialog-back" type="button" onClick={() => { setShowOrderForm(false); setOrderMessage(""); }}>← Model haqida</button>
                  <h2 id="dialog-product-name">Buyurtma qoldiring</h2>
                  <p className="dialog-selected-product">{selected.name_uz} <strong>{formatPrice(selected.price)}</strong></p>
                  <form className="order-form" onSubmit={submitOrderForm}>
                    <label>Ismingiz<input name="name" autoComplete="name" placeholder="Ismingiz" required /></label>
                    <label>Telefon raqamingiz<input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+998 90 123 45 67" required /></label>
                    <div className="form-row">
                      <label>Hudud<input name="region" autoComplete="address-level1" placeholder="Masalan, Toshkent" /></label>
                      <label>Manzil<input name="address" autoComplete="street-address" placeholder="Ixtiyoriy" /></label>
                    </div>
                    <label>Izoh <span className="optional-label">Ixtiyoriy</span><textarea name="comment" rows={2} placeholder="Qo‘shimcha istaklaringiz" /></label>
                    {orderMessage && <p className="notice" role="alert">{orderMessage}</p>}
                    <button className="button button-dark order-submit" disabled={submitting}>
                      {submitting ? <><span className="button-spinner" /> Yuborilmoqda...</> : <>Buyurtma yuborish <span aria-hidden="true">↗</span></>}
                    </button>
                    <p className="form-privacy">Buyurtma tasdiqlash uchun siz bilan bog‘lanamiz.</p>
                  </form>
                </>
              ) : (
                <>
                  <h2 id="dialog-product-name">{selected.name_uz}</h2>
                  {selected.brand && <p className="dialog-brand">{selected.brand}</p>}
                  <div className="dialog-price">
                    <strong>{formatPrice(selected.price)}</strong>
                    {selected.old_price && selected.old_price > selected.price && <del>{formatPrice(selected.old_price)}</del>}
                  </div>
                  {selected.description_uz && <p className="dialog-description">{selected.description_uz}</p>}
                  <dl className="product-specs">
                    {[
                      ["Mexanizm", selected.movement],
                      ["Korpus", selected.case_material],
                      ["Tasma", selected.strap],
                      ["Suvga chidamlilik", selected.water_resistance],
                      ["Korpus o‘lchami", selected.case_size],
                      ["Kafolat", selected.warranty],
                    ].filter((item): item is [string, string] => Boolean(item[1])).map(([label, value]) => (
                      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                    ))}
                  </dl>
                  <button className="button button-dark dialog-order-button" onClick={() => setShowOrderForm(true)}>
                    Buyurtma berish <span aria-hidden="true">↗</span>
                  </button>
                  <p className="dialog-footnote">To‘lov va yetkazib berish tafsilotlarini siz bilan bog‘lanib kelishamiz.</p>
                </>
              )}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
