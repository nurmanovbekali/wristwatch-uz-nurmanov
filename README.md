# NEW MODELL — Landing Page

A premium landing page for NEW MODELL, a luxury jewelry CAD, STL, and wax
design studio based in Tashkent, Uzbekistan.

## Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4
- Zero UI dependencies — all icons and the hero graphic are hand-drawn SVG

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

```
app/
  layout.tsx     — fonts (Fraunces / Inter / IBM Plex Mono), metadata
  page.tsx        — assembles the sections
  globals.css     — design tokens (@theme), keyframes
components/
  Navbar.tsx      — transparent → sticky nav, mobile menu
  Hero.tsx        — headline, subhead, quick stats, CTAs, signature gem
  Stats.tsx       — full-width studio-output stat band
  Services.tsx    — CAD / STL / Wax / Casting capability grid
  Footer.tsx      — contact + sitemap
  WireframeGem.tsx — signature visual: a CAD-style construction drawing
                      of a faceted stone
  icons.tsx       — bespoke single-weight line icons
```

## Design notes

- **Palette** — white paper background, deep emerald (`#0b3d2e` /
  `#0f6b4c`) as the primary interactive color, muted brass gold
  (`#9c7a3c`) reserved for accents (hover states, dividers, the table
  facet of the signature gem). No gradients, no glow/blur effects
  beyond the nav's scroll transition.
- **Type** — Fraunces (display serif) for headlines and numerals, Inter
  for UI copy, IBM Plex Mono for eyebrows, labels, and captions — a nod
  to the technical/CAD side of the business.
- **Signature element** — `WireframeGem`, a construction-drawing style
  rendering of a brilliant-cut stone with a slow, continuous rotation.
  It stands in for the studio's actual process (CAD → STL → wax → cast)
  rather than a decorative diamond icon.
- **Motion** — a single fade-up on hero load and the gem's slow spin;
  everything else relies on simple hover/color transitions.
  `prefers-reduced-motion` disables both animations.
