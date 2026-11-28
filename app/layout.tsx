import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const displayFont = Fraunces({
  subsets: ["latin"],
  variable: "--display-font",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sansFont = Inter({
  subsets: ["latin"],
  variable: "--sans-font",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WristWatch.uz — Premium qo'l soatlari",
  description:
    "O'zbekistondagi premium qo'l soatlari. Katalogni ko'ring va tez buyurtma bering.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased selection:bg-emerald-100">
        {children}
      </body>
    </html>
  );
}
