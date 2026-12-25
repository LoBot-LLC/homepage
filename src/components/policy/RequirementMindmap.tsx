"use client";

export type MindmapBranchTone = "role" | "uniform" | "second";

export type MindmapBranch = {
  key: MindmapBranchTone;
  title: string;
  items: string[];
};

type RequirementMindmapProps = {
  title: string;
  subtitle?: string;
  centerLabel: string;
  centerTitle: string;
  branches: MindmapBranch[];
};

const toneStyles: Record<
  MindmapBranchTone,
  { card: string; dot: string; itemDot: string; badge: string }
> = {
  role: {
    card: "border-brand-300/80 bg-brand-50/50 dark:border-brand-400/35 dark:bg-brand-500/[0.07]",
    dot: "bg-brand-500",
    itemDot: "bg-brand-500 dark:bg-brand-300",
    badge: "bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200",
  },
  uniform: {
    card: "border-sky-200/80 bg-sky-50/40 dark:border-sky-400/25 dark:bg-sky-500/[0.06]",
    dot: "bg-sky-500",
    itemDot: "bg-sky-500 dark:bg-sky-300",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200",
  },
  second: {
    card: "border-emerald-200/80 bg-emerald-50/40 dark:border-emerald-400/25 dark:bg-emerald-500/[0.06]",
    dot: "bg-emerald-500",
    itemDot: "bg-emerald-500 dark:bg-emerald-300",
    badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200",
  },
};

export function RequirementMindmap({
  title,
  subtitle,
  centerLabel,
  centerTitle,
  branches,
}: RequirementMindmapProps) {
  return (
    <section className="card p-6 sm:p-8" aria-label={title}>
      <div className="flex items-start gap-4">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="5" cy="6" r="2" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="19" cy="6" r="2" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="19" cy="18" r="2" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="5" cy="18" r="2" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M9.6 10.2 6.5 7.2M14.4 10.2l3.1-3M14.4 13.8l3.1 3M9.6 13.8l-3.1 3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>

      <div className="mt-8">
        {/* Center node */}
        <div className="relative z-10 mx-auto flex max-w-md flex-col items-center rounded-2xl border border-brand-300/70 bg-gradient-to-br from-brand-500 to-emerald-500 px-6 py-5 text-center text-white shadow-[0_14px_32px_-12px_rgba(20,184,166,0.55)] dark:border-brand-400/40">
          <span className="text-[11px] font-semibold tracking-[0.14em] text-white/80 uppercase">{centerLabel}</span>
          <span className="mt-1.5 text-lg font-bold sm:text-xl">{centerTitle}</span>
        </div>

        {/* Mobile connector: center stem turning into the left rail */}
        <div className="relative h-6 w-full md:hidden" aria-hidden="true">
          <span className="absolute top-0 left-1/2 h-3 w-0.5 -translate-x-1/2 bg-brand-400/60 dark:bg-brand-300/40" />
          <span className="absolute top-3 left-[11px] right-1/2 h-0.5 bg-brand-400/60 dark:bg-brand-300/40" />
          <span className="absolute top-3 left-[11px] h-3 w-0.5 bg-brand-400/60 dark:bg-brand-300/40" />
        </div>

        {/* Desktop connector: bus line feeding the three branch columns */}
        <svg
          viewBox="0 0 300 40"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="hidden h-10 w-full text-brand-400/60 md:block dark:text-brand-300/40"
        >
          <path
            d="M150 0V20M50 20H250M50 20V40M150 20V40M250 20V40"
            stroke="currentColor"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Branches */}
        <div className="relative grid gap-5 md:grid-cols-3 md:gap-4">
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-10 left-[11px] w-0.5 bg-brand-400/50 md:hidden dark:bg-brand-300/35"
          />
          {branches.map((branch) => {
            const tone = toneStyles[branch.key];
            return (
              <div key={branch.key} className="relative pl-8 md:pl-0">
                <span
                  aria-hidden="true"
                  className={`absolute top-8 left-[11px] h-0.5 w-[21px] md:hidden ${tone.dot} opacity-60`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute top-[27px] left-[5px] h-3 w-3 rounded-full ring-2 ring-white md:hidden dark:ring-[#0b1120] ${tone.dot}`}
                />
                <span
                  aria-hidden="true"
                  className={`absolute -top-1 left-1/2 hidden h-2.5 w-2.5 -translate-x-1/2 rounded-full ring-2 ring-white md:block dark:ring-[#0b1120] ${tone.dot}`}
                />
                <div className={`flex h-full flex-col rounded-2xl border p-4 sm:p-5 ${tone.card}`}>
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone.dot}`} aria-hidden="true" />
                    <h4 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">{branch.title}</h4>
                  </div>
                  <span
                    className={`mt-2 self-start rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${tone.badge}`}
                  >
                    {branch.items.length}
                  </span>
                  <ul className="mt-3 space-y-2.5">
                    {branch.items.map((item, index) => (
                      <li
                        key={`${branch.key}-${index}`}
                        className="flex gap-2.5 text-sm leading-relaxed break-words text-slate-700 dark:text-slate-300"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${tone.itemDot}`}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default RequirementMindmap;
