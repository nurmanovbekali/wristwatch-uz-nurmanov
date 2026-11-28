import type { Metadata } from "next";
import AdminPanel from "./AdminPanel";

export const metadata: Metadata = {
  title: "Admin panel | WristWatch.uz",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPanel />;
}
