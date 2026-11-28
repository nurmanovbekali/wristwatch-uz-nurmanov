import { IconArrowRight } from "./icons";
import { WireframeGem } from "./WireframeGem";

const QUICK_STATS = [
  { value: "5000+", label: "Models Delivered" },
  { value: "100", label: "Models / Day" },
  { value: "4–5", label: "Custom Designs Daily" },
];

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <div className="mx-auto grid max-w-(--container-page) grid-cols-1 gap-16 px-6 pb-20 pt-40 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-10 lg:pb-28 lg:pt-48">
        {/* Copy column */}
        <div className="animate-fade-up">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-600">
            CAD · STL · Wax — Tashkent, Uzbekistan
          </p>

          <h1 className="mt-6 max-w-xl font-display text-[44px] leading-[1.08] font-medium tracking-[-0.01em] text-ink sm:text-[56px] lg:text-[64px]">
            The future of{" "}
            <span className="italic text-emerald-700">jewelry design</span>
          </h1>

          <div className="mt-8 space-y-1 font-sans text-[17px] leading-relaxed text-ink-soft">
            <p>Turkey system.</p>
            <p>American technology.</p>
            <p>35 years of experience.</p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 rounded-full bg-emerald-900 px-6 py-3.5 font-sans text-[14.5px] font-medium text-paper transition-colors hover:bg-emerald-700"
            >
              Start Project
              <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a
              href="#portfolio"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong px-6 py-3.5 font-sans text-[14.5px] font-medium text-ink transition-colors hover:border-gold-500 hover:text-gold-700"
            >
              View Portfolio
            </a>
          </div>

          {/* inline quick stats */}
          <dl className="mt-16 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-8">
            {QUICK_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-[26px] font-medium text-ink sm:text-[30px]">
                  {stat.value}
                </dd>
                <dd className="mt-1 font-mono text-[10.5px] uppercase leading-tight tracking-[0.08em] text-ink-mute">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Signature visual column */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-0 -z-10 hidden bg-paper-alt lg:block" />
          <WireframeGem className="h-[320px] w-[320px] sm:h-[420px] sm:w-[420px] lg:h-[460px] lg:w-[460px]" />
        </div>
      </div>
    </section>
  );
}
