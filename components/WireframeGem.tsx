/**
 * WireframeGem — the page's signature element.
 *
 * Renders a brilliant-cut stone as a construction drawing rather than a
 * rendered illustration: every facet is a stroked polygon, as if lifted
 * from a CAD viewport mid-model. Emerald lines carry the structure, a
 * single gold line marks the table facet — the one edge a cutter treats
 * as a reference plane. This ties the mark directly to the studio's own
 * process (CAD → STL → wax → cast) instead of a generic diamond glyph.
 */
export function WireframeGem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 480"
      className={className}
      role="img"
      aria-label="Technical wireframe drawing of a faceted gemstone"
    >
      <g className="animate-slow-spin">
        {/* outer girdle */}
        <polygon
          points="240,60 340,140 370,240 300,420 180,420 110,240 140,140"
          fill="none"
          stroke="var(--color-emerald-600)"
          strokeWidth="1"
        />
        {/* table (gold reference facet) */}
        <polygon
          points="205,140 275,140 300,190 180,190"
          fill="none"
          stroke="var(--color-gold-500)"
          strokeWidth="1.25"
        />
        {/* crown facets */}
        <path
          d="M240,60 205,140 M240,60 275,140 M340,140 275,140 M110,240 180,190 M370,240 300,190"
          fill="none"
          stroke="var(--color-emerald-600)"
          strokeWidth="0.75"
          opacity="0.7"
        />
        {/* pavilion facets converging to the culet */}
        <path
          d="M180,190 240,420 M300,190 240,420 M110,240 240,420 M370,240 240,420 M180,420 240,420 M300,420 240,420"
          fill="none"
          stroke="var(--color-emerald-500)"
          strokeWidth="0.6"
          opacity="0.55"
        />
        {/* girdle facet ticks */}
        <path
          d="M140,140 110,240 M340,140 370,240"
          fill="none"
          stroke="var(--color-emerald-600)"
          strokeWidth="0.75"
          opacity="0.7"
        />
      </g>

      {/* construction crosshair — static, reads as a CAD origin marker */}
      <g stroke="var(--color-line-strong)" strokeWidth="0.75">
        <path d="M240,20 240,44" />
        <path d="M240,436 240,460" />
        <path d="M20,240 44,240" />
        <path d="M436,240 460,240" />
      </g>
    </svg>
  );
}
