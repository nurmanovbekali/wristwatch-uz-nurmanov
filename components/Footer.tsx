const STUDIO_LINKS = [
  { label: "Capabilities", href: "#services" },
  { label: "Studio Output", href: "#stats" },
  { label: "Portfolio", href: "#portfolio" },
];

const CONTACT_LINES = [
  "Tashkent, Uzbekistan",
  "hello@newmodell.uz",
  "+998 90 000 00 00",
];

export function Footer() {
  return (
    <footer id="contact" className="bg-emerald-950 text-paper">
      <div className="mx-auto max-w-(--container-page) px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.2fr_0.6fr_0.6fr_0.9fr]">
          <div>
            <span className="font-display text-[22px] font-medium tracking-[0.01em]">
              NEW MODELL
            </span>
            <p className="mt-4 max-w-xs font-sans text-[14px] leading-relaxed text-emerald-100/70">
              A jewelry CAD, STL, and wax design studio — Turkey system,
              American technology, 35 years of combined experience.
            </p>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-300">
              Studio
            </p>
            <ul className="mt-5 space-y-3">
              {STUDIO_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="font-sans text-[14px] text-emerald-100/80 transition-colors hover:text-paper"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-300">
              Contact
            </p>
            <ul className="mt-5 space-y-3">
              {CONTACT_LINES.map((line) => (
                <li key={line} className="font-sans text-[14px] text-emerald-100/80">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold-300">
              Start a project
            </p>
            <p className="mt-5 font-sans text-[14px] leading-relaxed text-emerald-100/80">
              Send drawings, references, or a rough sketch — we&apos;ll
              return a scoped CAD proposal within two business days.
            </p>
            <a
              href="mailto:hello@newmodell.uz"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-sans text-[13.5px] font-medium text-paper transition-colors hover:border-gold-500 hover:text-gold-300"
            >
              Email the studio
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-8 font-mono text-[11px] uppercase tracking-[0.1em] text-emerald-100/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} New Modell. All rights reserved.</p>
          <p>CAD · STL · Wax — Tashkent, Uzbekistan</p>
        </div>
      </div>
    </footer>
  );
}
