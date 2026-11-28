"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type OrderStatus = "new" | "processing" | "done" | "cancelled";
type AdminTab = "dashboard" | "orders" | "products" | "reviews";
type AuthState = "loading" | "checking" | "signedOut" | "admin" | "forbidden" | "error";

type Order = {
  id: string;
  created_at: string;
  product_id: string;
  product_name: string;
  product_price: number;
  customer_name: string;
  customer_phone: string;
  customer_region: string | null;
  customer_address: string | null;
  comment: string | null;
  status: OrderStatus;
};

type Product = {
  id: string;
  created_at: string;
  name_uz: string;
  name_ru: string | null;
  name_en: string | null;
  description_uz: string | null;
  description_ru: string | null;
  description_en: string | null;
  price: number;
  old_price: number | null;
  category: string | null;
  image_url: string | null;
  images: string[] | null;
  in_stock: boolean;
  featured: boolean;
  brand: string | null;
  movement: string | null;
  case_material: string | null;
  strap: string | null;
  water_resistance: string | null;
  case_size: string | null;
  warranty: string | null;
};

type Review = {
  id: string;
  created_at: string;
  product_id: string | null;
  author_name: string;
  rating: number;
  body: string;
  status: "pending" | "approved" | "rejected";
  verified_purchase: boolean;
};

type ProductDraft = {
  name_uz: string;
  name_ru: string;
  name_en: string;
  description_uz: string;
  description_ru: string;
  description_en: string;
  price: string;
  old_price: string;
  category: string;
  image_url: string;
  images: string;
  in_stock: boolean;
  featured: boolean;
  brand: string;
  movement: string;
  case_material: string;
  strap: string;
  water_resistance: string;
  case_size: string;
  warranty: string;
};

const emptyProductDraft: ProductDraft = {
  name_uz: "",
  name_ru: "",
  name_en: "",
  description_uz: "",
  description_ru: "",
  description_en: "",
  price: "",
  old_price: "",
  category: "Classic",
  image_url: "",
  images: "",
  in_stock: true,
  featured: false,
  brand: "",
  movement: "",
  case_material: "",
  strap: "",
  water_resistance: "",
  case_size: "",
  warranty: "",
};

const orderStatuses: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "Yangi" },
  { value: "processing", label: "Jarayonda" },
  { value: "done", label: "Tugallangan" },
  { value: "cancelled", label: "Bekor qilingan" },
];

const reviewStatuses = [
  { value: "pending", label: "Kutilmoqda" },
  { value: "approved", label: "Tasdiqlangan" },
  { value: "rejected", label: "Rad etilgan" },
] as const;

function formatPrice(value: number) {
  return `${Number(value || 0).toLocaleString("uz-UZ")} so'm`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("uz-UZ", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function toProductDraft(product: Product): ProductDraft {
  return {
    name_uz: product.name_uz ?? "",
    name_ru: product.name_ru ?? "",
    name_en: product.name_en ?? "",
    description_uz: product.description_uz ?? "",
    description_ru: product.description_ru ?? "",
    description_en: product.description_en ?? "",
    price: String(product.price ?? ""),
    old_price: product.old_price ? String(product.old_price) : "",
    category: product.category ?? "",
    image_url: product.image_url ?? "",
    images: (product.images ?? []).join("\n"),
    in_stock: product.in_stock ?? true,
    featured: product.featured ?? false,
    brand: product.brand ?? "",
    movement: product.movement ?? "",
    case_material: product.case_material ?? "",
    strap: product.strap ?? "",
    water_resistance: product.water_resistance ?? "",
    case_size: product.case_size ?? "",
    warranty: product.warranty ?? "",
  };
}

function parseImages(value: string) {
  return [...new Set(value.split(/[\n,]+/).map((url) => url.trim()).filter(Boolean))];
}

async function loadAllPages<T>(
  loadPage: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
) {
  const rows: T[] = [];
  const pageSize = 500;

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await loadPage(from, from + pageSize - 1);
    if (error) throw new Error(error.message);
    if (!data) break;
    rows.push(...data);
    if (data.length < pageSize) break;
  }

  return rows;
}

export default function AdminPanel() {
  const [authState, setAuthState] = useState<AuthState>("loading");
  const [sessionEmail, setSessionEmail] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("all");
  const [productSearch, setProductSearch] = useState("");
  const [reviewStatus, setReviewStatus] = useState("pending");
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productDraft, setProductDraft] = useState<ProductDraft>(emptyProductDraft);
  const [productSaving, setProductSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    let active = true;
    let verification = 0;

    async function verifySession(session: Session | null) {
      const currentVerification = ++verification;
      setSessionEmail(session?.user.email ?? "");
      setAuthError("");

      if (!session) {
        setAuthState("signedOut");
        return;
      }

      setAuthState("checking");
      try {
        const { data, error: roleError } = await supabase.rpc("is_admin");
        if (!active || currentVerification !== verification) return;

        if (roleError) {
          setAuthError(`Admin vakolatini tekshirib bo'lmadi: ${roleError.message}`);
          setAuthState("error");
        } else if (data === true) {
          setAuthState("admin");
          void loadData();
        } else {
          setAuthError("Bu hisobda admin vakolati mavjud emas.");
          setAuthState("forbidden");
        }
      } catch (roleError) {
        if (!active || currentVerification !== verification) return;
        setAuthError(
          roleError instanceof Error
            ? `Admin vakolatini tekshirib bo'lmadi: ${roleError.message}`
            : "Admin vakolatini tekshirib bo'lmadi.",
        );
        setAuthState("error");
      }
    }

    void supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) {
          setAuthError(`Sessiyani tekshirib bo'lmadi: ${sessionError.message}`);
          setAuthState("error");
          return;
        }
        void verifySession(data.session);
      })
      .catch((sessionError: unknown) => {
        if (!active) return;
        setAuthError(
          sessionError instanceof Error
            ? `Sessiyani tekshirib bo'lmadi: ${sessionError.message}`
            : "Sessiyani tekshirib bo'lmadi.",
        );
        setAuthState("error");
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => void verifySession(session), 0);
    });

    return () => {
      active = false;
      verification += 1;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (authState !== "admin") return;
    let timeout: ReturnType<typeof setTimeout>;

    const resetTimeout = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        void supabase.auth.signOut();
      }, 30 * 60 * 1000);
    };
    const activityEvents = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    activityEvents.forEach((event) =>
      window.addEventListener(event, resetTimeout, { passive: true }),
    );
    resetTimeout();

    return () => {
      clearTimeout(timeout);
      activityEvents.forEach((event) => window.removeEventListener(event, resetTimeout));
    };
  }, [authState]);

  async function loadData() {
    try {
      const [nextOrders, nextProducts, nextReviews] = await Promise.all([
        loadAllPages<Order>((from, to) =>
          supabase
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false })
            .range(from, to),
        ),
        loadAllPages<Product>((from, to) =>
          supabase
            .from("products")
            .select("*")
            .order("created_at", { ascending: false })
            .range(from, to),
        ),
        loadAllPages<Review>((from, to) =>
          supabase
            .from("reviews")
            .select("*")
            .order("created_at", { ascending: false })
            .range(from, to),
        ),
      ]);
      setOrders(nextOrders);
      setProducts(nextProducts);
      setReviews(nextReviews);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Admin ma'lumotlarini yuklab bo'lmadi.",
      );
    } finally {
      setDataLoading(false);
    }
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthBusy(true);
    setAuthError("");
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (loginError) setAuthError(loginError.message);
    } catch (loginError) {
      setAuthError(
        loginError instanceof Error
          ? loginError.message
          : "Tizimga kirishda xatolik yuz berdi.",
      );
    } finally {
      setAuthBusy(false);
    }
  }

  async function logout() {
    try {
      const { error: logoutError } = await supabase.auth.signOut();
      if (logoutError) setAuthError(logoutError.message);
    } catch (logoutError) {
      setAuthError(
        logoutError instanceof Error
          ? logoutError.message
          : "Tizimdan chiqishda xatolik yuz berdi.",
      );
    }
  }

  async function updateOrderStatus(order: Order, status: OrderStatus) {
    setError("");
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", order.id)
      .select("id")
      .single();
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setOrders((current) =>
      current.map((item) => (item.id === order.id ? { ...item, status } : item)),
    );
  }

  async function removeOrder(order: Order) {
    if (!window.confirm(`Buyurtma #${order.id.slice(0, 8)} o'chirilsinmi?`)) return;
    setError("");
    const { error: deleteError } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id)
      .select("id")
      .single();
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setOrders((current) => current.filter((item) => item.id !== order.id));
  }

  function openProductForm(product?: Product) {
    setEditingProduct(product ?? null);
    setProductDraft(product ? toProductDraft(product) : { ...emptyProductDraft });
    setProductFormOpen(true);
    setError("");
  }

  async function saveProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(productDraft.price);
    const oldPrice = productDraft.old_price ? Number(productDraft.old_price) : null;
    if (!productDraft.name_uz.trim() || !Number.isFinite(price) || price <= 0) {
      setError("O'zbekcha nom va noldan katta narx kiriting.");
      return;
    }
    if (oldPrice !== null && (!Number.isFinite(oldPrice) || oldPrice < 0)) {
      setError("Eski narxni to'g'ri kiriting.");
      return;
    }

    const nullable = (value: string) => value.trim() || null;
    const payload = {
      name_uz: productDraft.name_uz.trim(),
      name_ru: nullable(productDraft.name_ru),
      name_en: nullable(productDraft.name_en),
      description_uz: nullable(productDraft.description_uz),
      description_ru: nullable(productDraft.description_ru),
      description_en: nullable(productDraft.description_en),
      price,
      old_price: oldPrice,
      category: nullable(productDraft.category),
      image_url: nullable(productDraft.image_url),
      images: parseImages(productDraft.images),
      in_stock: productDraft.in_stock,
      featured: productDraft.featured,
      brand: nullable(productDraft.brand),
      movement: nullable(productDraft.movement),
      case_material: nullable(productDraft.case_material),
      strap: nullable(productDraft.strap),
      water_resistance: nullable(productDraft.water_resistance),
      case_size: nullable(productDraft.case_size),
      warranty: nullable(productDraft.warranty),
    };

    setProductSaving(true);
    setError("");
    const result = editingProduct
      ? await supabase
          .from("products")
          .update(payload)
          .eq("id", editingProduct.id)
          .select("*")
          .single()
      : await supabase.from("products").insert(payload).select("*").single();
    setProductSaving(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (editingProduct) {
      setProducts((current) =>
        current.map((product) => (product.id === editingProduct.id ? result.data : product)),
      );
    } else {
      setProducts((current) => [result.data, ...current]);
    }
    setProductFormOpen(false);
    setEditingProduct(null);
  }

  async function uploadProductImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const allowedTypes: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    if (!allowedTypes[file.type]) {
      setError("Rasm JPG, PNG yoki WebP formatida bo'lishi kerak.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Rasm hajmi 8 MB dan oshmasligi kerak.");
      return;
    }

    setUploadingImage(true);
    setError("");
    try {
      const path = `${crypto.randomUUID()}.${allowedTypes[file.type]}`;
      const { data, error: uploadError } = await supabase.storage
        .from("products")
        .upload(path, file, { cacheControl: "3600", contentType: file.type });

      if (uploadError) {
        setError(`Rasm yuklanmadi: ${uploadError.message}`);
        return;
      }
      const { data: publicUrl } = supabase.storage.from("products").getPublicUrl(data.path);
      setProductDraft((current) => ({
        ...current,
        image_url: publicUrl.publicUrl,
        images: parseImages(`${current.images}\n${publicUrl.publicUrl}`).join("\n"),
      }));
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? `Rasm yuklanmadi: ${uploadError.message}`
          : "Rasm yuklanmadi.",
      );
    } finally {
      setUploadingImage(false);
    }
  }

  async function removeProduct(product: Product) {
    if (!window.confirm(`"${product.name_uz}" mahsuloti o'chirilsinmi?`)) return;
    setError("");
    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id)
      .select("id")
      .single();
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setProducts((current) => current.filter((item) => item.id !== product.id));
  }

  async function updateReviewStatus(review: Review, status: Review["status"]) {
    setError("");
    const { error: updateError } = await supabase
      .from("reviews")
      .update({ status })
      .eq("id", review.id)
      .select("id")
      .single();
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setReviews((current) =>
      current.map((item) => (item.id === review.id ? { ...item, status } : item)),
    );
  }

  async function removeReview(review: Review) {
    if (!window.confirm("Ushbu sharh o'chirilsinmi?")) return;
    setError("");
    const { error: deleteError } = await supabase
      .from("reviews")
      .delete()
      .eq("id", review.id)
      .select("id")
      .single();
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setReviews((current) => current.filter((item) => item.id !== review.id));
  }

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLocaleLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderStatus === "all" || order.status === orderStatus;
      const searchable = [
        order.id,
        order.product_name,
        order.customer_name,
        order.customer_phone,
        order.customer_region ?? "",
      ]
        .join(" ")
        .toLocaleLowerCase();
      return matchesStatus && (!query || searchable.includes(query));
    });
  }, [orderSearch, orderStatus, orders]);

  const filteredProducts = useMemo(() => {
    const query = productSearch.trim().toLocaleLowerCase();
    return products.filter((product) =>
      [product.name_uz, product.name_ru ?? "", product.category ?? "", product.brand ?? ""]
        .join(" ")
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [productSearch, products]);

  const visibleReviews = useMemo(
    () => reviews.filter((review) => review.status === reviewStatus),
    [reviewStatus, reviews],
  );

  const dashboardStats = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const completed = orders.filter((order) => order.status === "done");
    const days = Array.from({ length: 14 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (13 - index));
      return date;
    });
    const trend = days.map((date) => {
      const key = date.toDateString();
      return {
        label: date.toLocaleDateString("uz-UZ", { day: "2-digit", month: "2-digit" }),
        count: orders.filter((order) => new Date(order.created_at).toDateString() === key).length,
      };
    });
    const countsBy = (keyFor: (order: Order) => string) => {
      const counts = new Map<string, number>();
      orders.forEach((order) => {
        const key = keyFor(order).trim();
        if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
      });
      return [...counts.entries()]
        .sort((left, right) => right[1] - left[1])
        .slice(0, 5);
    };

    return {
      total: orders.length,
      thisMonth: orders.filter((order) => new Date(order.created_at) >= startOfMonth).length,
      newOrders: orders.filter((order) => order.status === "new").length,
      completed: completed.length,
      revenue: completed.reduce((sum, order) => sum + Number(order.product_price || 0), 0),
      trend,
      topProducts: countsBy((order) => order.product_name),
      regions: countsBy((order) => order.customer_region ?? ""),
    };
  }, [orders]);

  function exportOrders() {
    const fields: (keyof Order)[] = [
      "id",
      "created_at",
      "product_name",
      "product_price",
      "customer_name",
      "customer_phone",
      "customer_region",
      "customer_address",
      "comment",
      "status",
    ];
    const escapeCsv = (value: unknown) => {
      const text = String(value ?? "");
      const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    };
    const csv = [
      fields.join(","),
      ...filteredOrders.map((order) => fields.map((field) => escapeCsv(order[field])).join(",")),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `wristwatch-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (authState === "loading" || authState === "checking") {
    return <main className="admin-login"><p className="muted">Admin sessiyasi tekshirilmoqda...</p></main>;
  }

  if (authState !== "admin") {
    return (
      <main className="admin-login">
        {authState === "signedOut" ? (
          <form onSubmit={login}>
            <p className="eyebrow">WristWatch.uz</p>
            <h1>Admin panel</h1>
            <label htmlFor="admin-email">Email</label>
            <input id="admin-email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label htmlFor="admin-password">Parol</label>
            <input id="admin-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            {authError && <p className="notice" role="alert">{authError}</p>}
            <button disabled={authBusy}>{authBusy ? "Kirilmoqda..." : "Kirish"}</button>
          </form>
        ) : (
          <section className="admin-login-message">
            <p className="eyebrow">WristWatch.uz</p>
            <h1>Ruxsat tekshiruvi</h1>
            <p className="notice" role="alert">{authError}</p>
            <button onClick={logout}>Chiqish</button>
          </section>
        )}
      </main>
    );
  }

  return (
    <main className="admin">
      <header className="admin-header">
        <div>
          <p className="eyebrow">WristWatch.uz boshqaruvi</p>
          <h1>{tab === "dashboard" ? "Umumiy ko'rinish" : tab === "orders" ? "Buyurtmalar" : tab === "products" ? "Mahsulotlar" : "Sharhlar"}</h1>
        </div>
        <div className="admin-actions">
          <span>{sessionEmail}</span>
          <Link className="admin-back-link" href="/">Saytga qaytish</Link>
          <button onClick={logout}>Chiqish</button>
        </div>
      </header>

      <nav className="admin-tabs" aria-label="Admin bo'limlari">
        {([
          ["dashboard", "Statistika"],
          ["orders", "Buyurtmalar"],
          ["products", "Mahsulotlar"],
          ["reviews", "Sharhlar"],
        ] as [AdminTab, string][]).map(([value, label]) => (
          <button
            key={value}
            className={tab === value ? "active" : ""}
            aria-current={tab === value ? "page" : undefined}
            onClick={() => setTab(value)}
          >
            {label}
            {value === "orders" && dashboardStats.newOrders > 0 && (
              <span className="tab-count">{dashboardStats.newOrders}</span>
            )}
            {value === "reviews" && reviews.filter((review) => review.status === "pending").length > 0 && (
              <span className="tab-count">{reviews.filter((review) => review.status === "pending").length}</span>
            )}
          </button>
        ))}
        <button className="admin-refresh" onClick={() => { setError(""); setDataLoading(true); void loadData(); }} disabled={dataLoading}>
          {dataLoading ? "Yangilanmoqda..." : "Yangilash"}
        </button>
      </nav>

      {error && <p className="notice admin-notice" role="alert">{error}</p>}
      {dataLoading ? (
        <p className="muted admin-loading">Ma&apos;lumotlar yuklanmoqda...</p>
      ) : (
        <>
          {tab === "dashboard" && (
            <section className="admin-dashboard">
              <div className="stat-cards">
                <article><span>Jami buyurtmalar</span><strong>{dashboardStats.total}</strong></article>
                <article><span>Shu oy</span><strong>{dashboardStats.thisMonth}</strong></article>
                <article><span>Yangi buyurtmalar</span><strong>{dashboardStats.newOrders}</strong></article>
                <article><span>Tugallangan daromad</span><strong>{formatPrice(dashboardStats.revenue)}</strong><small>{dashboardStats.completed} ta buyurtma</small></article>
              </div>
              <div className="dashboard-grid">
                <section className="admin-card trend-card">
                  <div className="admin-section-heading"><div><p className="eyebrow">Oxirgi 14 kun</p><h2>Buyurtmalar dinamikasi</h2></div></div>
                  {dashboardStats.trend.some((item) => item.count > 0) ? (
                    <div className="trend-chart" role="img" aria-label="Oxirgi 14 kundagi buyurtmalar soni">
                      {dashboardStats.trend.map((item) => {
                        const max = Math.max(...dashboardStats.trend.map((day) => day.count), 1);
                        return (
                          <div className="trend-column" key={item.label} title={`${item.label}: ${item.count}`}>
                            <span>{item.count || ""}</span>
                            <div className="trend-bar-wrap"><div className="trend-bar" style={{ height: `${Math.max((item.count / max) * 100, item.count ? 8 : 0)}%` }} /></div>
                            <small>{item.label}</small>
                          </div>
                        );
                      })}
                    </div>
                  ) : <p className="muted">Oxirgi 14 kunda buyurtmalar bo&apos;lmagan.</p>}
                </section>
                <section className="admin-card">
                  <div className="admin-section-heading"><div><p className="eyebrow">Eng ko&apos;p buyurtma</p><h2>Mahsulotlar</h2></div></div>
                  {dashboardStats.topProducts.length ? (
                    <ol className="ranked-list">{dashboardStats.topProducts.map(([name, count]) => <li key={name}><span>{name}</span><strong>{count}</strong></li>)}</ol>
                  ) : <p className="muted">Hozircha ma&apos;lumot yo&apos;q.</p>}
                </section>
                <section className="admin-card">
                  <div className="admin-section-heading"><div><p className="eyebrow">Hududlar</p><h2>Mijozlar joylashuvi</h2></div></div>
                  {dashboardStats.regions.length ? (
                    <ol className="ranked-list">{dashboardStats.regions.map(([region, count]) => <li key={region}><span>{region}</span><strong>{count}</strong></li>)}</ol>
                  ) : <p className="muted">Hudud ko&apos;rsatilgan buyurtmalar yo&apos;q.</p>}
                </section>
              </div>
            </section>
          )}

          {tab === "orders" && (
            <section className="admin-section">
              <div className="admin-toolbar">
                <input aria-label="Buyurtma qidirish" placeholder="Ism, telefon yoki mahsulot..." value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} />
                <select aria-label="Buyurtma holati" value={orderStatus} onChange={(event) => setOrderStatus(event.target.value)}>
                  <option value="all">Barcha holatlar</option>
                  {orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                </select>
                <button className="secondary-button" onClick={exportOrders} disabled={!filteredOrders.length}>CSV yuklab olish</button>
              </div>
              {filteredOrders.length === 0 ? <p className="empty-state">Bu filtrga mos buyurtma topilmadi.</p> : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Buyurtma</th><th>Mijoz</th><th>Hudud / manzil</th><th>Sana</th><th>Holati</th><th>Amallar</th></tr></thead>
                    <tbody>{filteredOrders.map((order) => (
                      <tr key={order.id}>
                        <td><strong>#{order.id.slice(0, 8).toUpperCase()}</strong><span>{order.product_name}</span><span className="table-price">{formatPrice(order.product_price)}</span></td>
                        <td><strong>{order.customer_name}</strong><a href={`tel:${order.customer_phone}`}>{order.customer_phone}</a>{order.comment && <small>{order.comment}</small>}</td>
                        <td>{order.customer_region || "—"}<span>{order.customer_address || "—"}</span></td>
                        <td>{formatDate(order.created_at)}</td>
                        <td><select className={`status-select status-${order.status}`} aria-label={`${order.id} holati`} value={order.status} onChange={(event) => void updateOrderStatus(order, event.target.value as OrderStatus)}>{orderStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}</select></td>
                        <td><button className="text-danger" onClick={() => void removeOrder(order)}>O&apos;chirish</button></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === "products" && (
            <section className="admin-section">
              <div className="admin-toolbar">
                <input aria-label="Mahsulot qidirish" placeholder="Mahsulot, kategoriya yoki brend..." value={productSearch} onChange={(event) => setProductSearch(event.target.value)} />
                <span className="toolbar-count">{filteredProducts.length} / {products.length} mahsulot</span>
                <button className="primary-button" onClick={() => openProductForm()}>+ Mahsulot qo&apos;shish</button>
              </div>
              {filteredProducts.length === 0 ? <p className="empty-state">Mahsulot topilmadi.</p> : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Mahsulot</th><th>Kategoriya</th><th>Narx</th><th>Holati</th><th>Amallar</th></tr></thead>
                    <tbody>{filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="admin-product-cell">
                            {product.image_url ? (
                              <Image src={product.image_url} alt="" width={42} height={42} unoptimized />
                            ) : <span className="product-placeholder admin-product-placeholder">WW</span>}
                            <div><strong>{product.name_uz}</strong><span>{product.brand || "Brend ko'rsatilmagan"}</span></div>
                          </div>
                        </td>
                        <td>{product.category || "—"}</td>
                        <td><strong>{formatPrice(product.price)}</strong>{product.old_price && <span className="old-price">{formatPrice(product.old_price)}</span>}</td>
                        <td><span className={`product-state ${product.in_stock ? "available" : "unavailable"}`}>{product.in_stock ? "Sotuvda" : "Sotuvda yo'q"}</span>{product.featured && <span className="featured-label">Tanlangan</span>}</td>
                        <td className="table-actions"><button className="text-button" onClick={() => openProductForm(product)}>Tahrirlash</button><button className="text-danger" onClick={() => void removeProduct(product)}>O&apos;chirish</button></td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === "reviews" && (
            <section className="admin-section">
              <div className="admin-toolbar">
                <select aria-label="Sharh holati" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)}>
                  {reviewStatuses.map((status) => <option key={status.value} value={status.value}>{status.label} ({reviews.filter((review) => review.status === status.value).length})</option>)}
                </select>
                <span className="toolbar-count">{visibleReviews.length} ta sharh</span>
              </div>
              {visibleReviews.length === 0 ? <p className="empty-state">Bu bo&apos;limda sharhlar yo&apos;q.</p> : (
                <div className="review-list">
                  {visibleReviews.map((review) => (
                    <article className="review-card" key={review.id}>
                      <div className="review-heading"><div><strong>{review.author_name}</strong><span className="review-stars" aria-label={`${review.rating} / 5`}>{"★".repeat(Math.max(0, Math.min(5, review.rating)))}</span></div><time>{formatDate(review.created_at)}</time></div>
                      <p className="review-product">{products.find((product) => product.id === review.product_id)?.name_uz ?? "Mahsulot ko'rsatilmagan"}{review.verified_purchase && <span className="verified-label">Tasdiqlangan xarid</span>}</p>
                      <p className="review-body">{review.body}</p>
                      <div className="review-actions">
                        {reviewStatuses.filter((status) => status.value !== review.status).map((status) => <button key={status.value} className="secondary-button" onClick={() => void updateReviewStatus(review, status.value)}>{status.value === "approved" ? "Tasdiqlash" : status.value === "rejected" ? "Rad etish" : "Kutilmoqda"}</button>)}
                        <button className="text-danger" onClick={() => void removeReview(review)}>O&apos;chirish</button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </>
      )}

      {productFormOpen ? (
        <div className="modal-backdrop admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !productSaving) setProductFormOpen(false); }}>
          <form className="product-form" onSubmit={saveProduct} role="dialog" aria-modal="true" aria-labelledby="product-form-title">
            <div className="product-form-header"><div><p className="eyebrow">Katalog</p><h2 id="product-form-title">{editingProduct ? "Mahsulotni tahrirlash" : "Yangi mahsulot"}</h2></div><button type="button" className="close" onClick={() => setProductFormOpen(false)} aria-label="Yopish">×</button></div>
            <div className="product-form-grid">
              <label>O&apos;zbekcha nom<input value={productDraft.name_uz} onChange={(event) => setProductDraft({ ...productDraft, name_uz: event.target.value })} required /></label>
              <label>Kategoriya<input value={productDraft.category} onChange={(event) => setProductDraft({ ...productDraft, category: event.target.value })} /></label>
              <label>Ruscha nom<input value={productDraft.name_ru} onChange={(event) => setProductDraft({ ...productDraft, name_ru: event.target.value })} /></label>
              <label>Inglizcha nom<input value={productDraft.name_en} onChange={(event) => setProductDraft({ ...productDraft, name_en: event.target.value })} /></label>
              <label>Narxi (so&apos;m)<input type="number" min="1" step="1" value={productDraft.price} onChange={(event) => setProductDraft({ ...productDraft, price: event.target.value })} required /></label>
              <label>Eski narx (ixtiyoriy)<input type="number" min="0" step="1" value={productDraft.old_price} onChange={(event) => setProductDraft({ ...productDraft, old_price: event.target.value })} /></label>
              <label>Brend<input value={productDraft.brand} onChange={(event) => setProductDraft({ ...productDraft, brand: event.target.value })} /></label>
              <label>Mexanizm<input value={productDraft.movement} onChange={(event) => setProductDraft({ ...productDraft, movement: event.target.value })} /></label>
              <label>Korpus materiali<input value={productDraft.case_material} onChange={(event) => setProductDraft({ ...productDraft, case_material: event.target.value })} /></label>
              <label>Tasma<input value={productDraft.strap} onChange={(event) => setProductDraft({ ...productDraft, strap: event.target.value })} /></label>
              <label>Suvga chidamliligi<input value={productDraft.water_resistance} onChange={(event) => setProductDraft({ ...productDraft, water_resistance: event.target.value })} /></label>
              <label>Korpus o&apos;lchami<input value={productDraft.case_size} onChange={(event) => setProductDraft({ ...productDraft, case_size: event.target.value })} /></label>
              <label>Kafolat<input value={productDraft.warranty} onChange={(event) => setProductDraft({ ...productDraft, warranty: event.target.value })} /></label>
              <label className="span-two">O&apos;zbekcha tavsif<textarea rows={3} value={productDraft.description_uz} onChange={(event) => setProductDraft({ ...productDraft, description_uz: event.target.value })} /></label>
              <label className="span-two">Ruscha tavsif<textarea rows={2} value={productDraft.description_ru} onChange={(event) => setProductDraft({ ...productDraft, description_ru: event.target.value })} /></label>
              <label className="span-two">Inglizcha tavsif<textarea rows={2} value={productDraft.description_en} onChange={(event) => setProductDraft({ ...productDraft, description_en: event.target.value })} /></label>
              <label className="span-two">Asosiy rasm URL<input type="url" value={productDraft.image_url} onChange={(event) => setProductDraft({ ...productDraft, image_url: event.target.value })} placeholder="https://..." /></label>
              {productDraft.image_url && (
                <div className="product-image-preview">
                  <Image src={productDraft.image_url} alt="Mahsulot rasmi oldindan ko‘rinishi" width={58} height={58} unoptimized />
                  <span>Asosiy rasm oldindan ko‘rinishi</span>
                </div>
              )}
              <label className="span-two">Qo&apos;shimcha rasmlar (har qatorga bitta URL)<textarea rows={3} value={productDraft.images} onChange={(event) => setProductDraft({ ...productDraft, images: event.target.value })} /></label>
              <label className="image-upload span-two">Rasm yuklash (JPG, PNG, WebP; 8 MB gacha)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadProductImage(event)} disabled={uploadingImage} />{uploadingImage && <span>Yuklanmoqda...</span>}</label>
              <label className="check-label"><input type="checkbox" checked={productDraft.in_stock} onChange={(event) => setProductDraft({ ...productDraft, in_stock: event.target.checked })} /> Sotuvda mavjud</label>
              <label className="check-label"><input type="checkbox" checked={productDraft.featured} onChange={(event) => setProductDraft({ ...productDraft, featured: event.target.checked })} /> Tanlangan mahsulot</label>
            </div>
            {error && <p className="notice" role="alert">{error}</p>}
            <div className="product-form-actions"><button type="button" className="secondary-button" onClick={() => setProductFormOpen(false)} disabled={productSaving}>Bekor qilish</button><button className="primary-button" disabled={productSaving || uploadingImage}>{productSaving ? "Saqlanmoqda..." : "Saqlash"}</button></div>
          </form>
        </div>
      ) : null}
    </main>
  );
}
