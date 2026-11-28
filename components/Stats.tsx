const STATS = [
  {
    value: "5000+",
    label: "Models delivered",
    note: "CAD files shipped to goldsmiths and casting houses",
  },
  {
    value: "100",
    label: "Models per day",
    note: "Sustained studio output at full capacity",
  },
  {
    value: "4–5",
    label: "Custom designs daily",
    note: "One-off commissions, modeled to spec",
  },
  {
    value: "35",
    label: "Years of experience",
    note: "Combined across the founding design team",
  },
];

export function Stats() {
  return (
    <section id="stats" className="border-b border-line bg-paper-alt">
      <div className="mx-auto max-w-(--container-page) px-6 py-16 lg:px-10 lg:py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-600">
          Studio output
        </p>

        <dl className="mt-10 grid grid-cols-2 border-t border-line lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={[
                "border-b border-line px-0 py-8 pr-6 lg:border-b-0 lg:py-10",
                i % 2 === 0 ? "" : "pl-6 lg:pl-8",
                i < STATS.length - 1 ? "lg:border-r lg:border-line" : "",
                i < 2 ? "lg:pr-8" : "lg:pr-0",
              ].join(" ")}
            >
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-display text-[40px] font-medium leading-none text-ink sm:text-[48px]">
                {stat.value}
              </dd>
              <dd className="mt-3 font-sans text-[14px] font-medium text-ink">
                {stat.label}
              </dd>
              <dd className="mt-1.5 font-sans text-[13px] leading-snug text-ink-mute">
                {stat.note}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
