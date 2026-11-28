"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string;
  created_at: string;
  product_name: string;
  product_price: number;
  customer_name: string;
  customer_phone: string;
  customer_region?: string;
  customer_address?: string;
  comment?: string;
  status: "new" | "processing" | "done" | "cancelled";
};

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sessionEmail, setSessionEmail] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadOrders() {
    const { data, error: fetchError } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (fetchError) setError(fetchError.message);
    else setOrders(data ?? []);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const session = data.session;
      setSessionEmail(session?.user.email ?? "");
      if (session) loadOrders();
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionEmail(session?.user.email ?? "");
      if (session) loadOrders();
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (loginError) setError(loginError.message);
  }

  async function logout() {
    await supabase.auth.signOut();
  }

  async function setStatus(order: Order, status: Order["status"]) {
    const { error: updateError } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", order.id);
    if (updateError) setError(updateError.message);
    else await loadOrders();
  }

  async function removeOrder(order: Order) {
    if (!confirm("Buyurtmani o'chirish?")) return;
    const { error: deleteError } = await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);
    if (deleteError) setError(deleteError.message);
    else await loadOrders();
  }

  if (!sessionEmail) {
    return (
      <main className="admin-login">
        <form onSubmit={login}>
          <p className="eyebrow">WristWatch.uz</p>
          <h1>Admin panel</h1>
          <label>Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>Parol
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error && <p className="notice">{error}</p>}
          <button disabled={loading}>{loading ? "Kirilmoqda..." : "Kirish"}</button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin">
      <header>
        <div>
          <p className="eyebrow">WristWatch.uz</p>
          <h1>Buyurtmalar</h1>
        </div>
        <div className="admin-actions">
          <span>{sessionEmail}</span>
          <button onClick={logout}>Chiqish</button>
        </div>
      </header>
      {error && <p className="notice">{error}</p>}
      <section className="orders">
        {orders.length === 0 ? (
          <p className="muted">Buyurtmalar yo&apos;q.</p>
        ) : orders.map((order) => (
          <article key={order.id}>
            <div>
              <p className="order-id">#{order.id.slice(0, 8).toUpperCase()}</p>
              <h2>{order.product_name}</h2>
              <strong>{order.product_price?.toLocaleString("uz-UZ")} so&apos;m</strong>
              <p>{order.customer_name} · {order.customer_phone}</p>
              {(order.customer_region || order.customer_address) && (
                <p>{order.customer_region} {order.customer_address}</p>
              )}
              {order.comment && <p>{order.comment}</p>}
              <p className="date">{new Date(order.created_at).toLocaleString("uz-UZ")}</p>
            </div>
            <div className="order-actions">
              <select
                value={order.status || "new"}
                onChange={(event) => setStatus(order, event.target.value as Order["status"])}
              >
                <option value="new">Yangi</option>
                <option value="processing">Jarayonda</option>
                <option value="done">Tugallangan</option>
                <option value="cancelled">Bekor qilingan</option>
              </select>
              <button className="delete" onClick={() => removeOrder(order)}>O&apos;chirish</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
