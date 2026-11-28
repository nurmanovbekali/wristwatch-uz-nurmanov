import type { SVGProps } from "react";

/**
 * A small set of bespoke, single-weight line icons.
 * Deliberately not a generic icon-library import — each glyph is drawn
 * to read as a technical/CAD mark rather than a decorative pictogram.
 */

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function IconCad(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7Z" />
      <path d="M3.5 7 12 11.5 20.5 7" />
      <path d="M12 11.5V21.5" />
      <path d="M7.75 4.75 16.25 9.25" />
    </svg>
  );
}

export function IconLayers(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3 21 8l-9 5-9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 16 9 5 9-5" />
    </svg>
  );
}

export function IconWax(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.75c2.5 3.6 5 6.9 5 10.2a5 5 0 0 1-10 0c0-3.3 2.5-6.6 5-10.2Z" />
      <path d="M9.75 15.25a2.25 2.25 0 0 0 2.25 2" />
    </svg>
  );
}

export function IconCast(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="4" y="4" width="16" height="16" rx="1" />
      <path d="M4 9.5h16" />
      <path d="M9.5 4v16" />
      <path d="M14.5 14.5 18 18" />
    </svg>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 12h16" />
      <path d="m13 5 7 7-7 7" />
    </svg>
  );
}

export function IconMenu(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

export function IconClose(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m5 5 14 14" />
      <path d="m19 5-14 14" />
    </svg>
  );
}
