import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fraunces, Inter } from "next/font/google";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const displayFont = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--display-font",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sansFont = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--sans-font",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "WristWatch.uz — Premium qo'l soatlari",
  description:
    "O'zbekistondagi premium qo'l soatlari. Katalogni ko'ring va tez buyurtma bering.",
  metadataBase: siteUrl,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "WristWatch.uz",
    title: "WristWatch.uz — Premium qo'l soatlari",
    description:
      "O'zbekistondagi premium qo'l soatlari. Katalogni ko'ring va tez buyurtma bering.",
    locale: "uz_UZ",
    images: ["/og-image.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "WristWatch.uz — Premium qo'l soatlari",
    description:
      "O'zbekistondagi premium qo'l soatlari. Katalogni ko'ring va tez buyurtma bering.",
    images: ["/og-image.jpg"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Nonce-based CSP requires request-rendered HTML so Next can nonce its scripts.
  await headers();

  return (
    <html lang="uz" className={`${displayFont.variable} ${sansFont.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased selection:bg-emerald-100">
        {children}
      </body>
    </html>
  );
}
