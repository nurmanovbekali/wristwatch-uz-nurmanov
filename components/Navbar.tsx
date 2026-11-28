"use client";

import { useEffect, useState } from "react";
import { IconArrowRight, IconClose, IconMenu } from "./icons";

const NAV_LINKS = [
  { label: "Capabilities", href: "#services" },
  { label: "Process", href: "#stats" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || menuOpen
          ? "bg-paper/90 backdrop-blur-md border-b border-line"
          : "bg-transparent border-b border-transparent",
      ].join(" ")}
    >
      <div className="mx-auto flex h-[76px] max-w-(--container-page) items-center justify-between px-6 lg:px-10">
        {/* Logo */}
        <a href="#top" className="flex items-baseline gap-2">
          <span className="font-display text-[20px] font-medium tracking-[0.01em] text-ink">
            NEW MODELL
          </span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-emerald-600 sm:inline">
            Est. Tashkent
          </span>
        </a>

        {/* Center nav */}
        <nav className="hidden items-center gap-10 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-sans text-[14px] text-ink-soft transition-colors hover:text-emerald-700"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden lg:block">
          <a
            href="#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-emerald-900 px-5 py-2.5 font-sans text-[13.5px] font-medium text-paper transition-colors hover:bg-emerald-700"
          >
            Start a Project
            <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className="flex h-10 w-10 items-center justify-center text-ink lg:hidden"
        >
          {menuOpen ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu panel */}
      <div
        className={[
          "grid overflow-hidden bg-paper transition-[grid-template-rows] duration-300 ease-out lg:hidden",
          menuOpen ? "grid-rows-[1fr] border-b border-line" : "grid-rows-[0fr]",
        ].join(" ")}
      >
        <div className="min-h-0">
          <nav className="flex flex-col gap-1 px-6 py-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-line py-3.5 font-sans text-[15px] text-ink-soft last:border-none"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-900 px-5 py-3 font-sans text-[14px] font-medium text-paper"
            >
              Start a Project
              <IconArrowRight className="h-3.5 w-3.5" />
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
