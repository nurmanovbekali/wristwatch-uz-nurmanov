import { IconCad, IconCast, IconLayers, IconWax } from "./icons";

const SERVICES = [
  {
    icon: IconCad,
    title: "CAD Design",
    description:
      "Parametric jewelry modeling built to production tolerances — rings, sets, and bespoke commissions rendered to exact specification.",
  },
  {
    icon: IconLayers,
    title: "STL Preparation",
    description:
      "Print-ready STL output, checked and repaired mesh by mesh so every file resolves cleanly on your printer of choice.",
  },
  {
    icon: IconWax,
    title: "Wax Design & Printing",
    description:
      "High-resolution wax models with true-to-metal shrinkage allowances, finished for direct investment casting.",
  },
  {
    icon: IconCast,
    title: "Casting-Ready Output",
    description:
      "Sprue, gate, and support planning handled at the design stage, so what arrives at your bench is ready to cast.",
  },
];

export function Services() {
  return (
    <section id="services" className="border-b border-line">
      <div className="mx-auto max-w-(--container-page) px-6 py-20 lg:px-10 lg:py-28">
        <div className="max-w-xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-emerald-600">
            Capabilities
          </p>
          <h2 className="mt-5 font-display text-[32px] font-medium leading-tight text-ink sm:text-[40px]">
            From concept to <span className="italic text-emerald-700">cast-ready</span>
          </h2>
          <p className="mt-4 font-sans text-[15.5px] leading-relaxed text-ink-soft">
            Four disciplines, one continuous workflow — each piece moves from
            digital model to physical form without leaving the studio.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="group flex flex-col bg-paper p-8 transition-colors hover:bg-paper-alt"
            >
              <Icon className="h-6 w-6 text-emerald-700" />
              <h3 className="mt-6 font-display text-[19px] font-medium text-ink">
                {title}
              </h3>
              <p className="mt-3 font-sans text-[14px] leading-relaxed text-ink-mute">
                {description}
              </p>
              <span className="mt-6 h-px w-8 bg-gold-500 transition-all duration-300 group-hover:w-14" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
