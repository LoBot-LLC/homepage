"use client";

export type TimelineStep = {
  title: string;
  desc?: string;
  items: string[];
  /** Visually emphasizes step 2 (the role-specific proof). */
  highlight?: boolean;
};

type RequirementTimelineProps = {
  title: string;
  subtitle?: string;
  steps: TimelineStep[];
};

export function RequirementTimeline({ title, subtitle, steps }: RequirementTimelineProps) {
  return (
    <section className="card p-6 sm:p-8" aria-label={title}>
      <div className="flex items-start gap-4">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path
              d="M8 4v4M16 4v4M4 9h16M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M8 14l2.2 2L14 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <div>
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>

      <ol className="relative mt-8 space-y-6">
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-6 left-[21px] w-0.5 rounded-full bg-gradient-to-b from-brand-500 via-emerald-400 to-brand-200 dark:from-brand-400 dark:via-emerald-400 dark:to-brand-500/20"
        />
        {steps.map((step, index) => (
          <li key={step.title} className="relative pl-14 sm:pl-16">
            <span
              className="absolute top-0 left-0 z-10 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-400 text-sm font-bold text-white shadow-md ring-4 ring-white dark:ring-[#0b1120]"
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div
              className={`rounded-2xl border p-4 transition-colors duration-200 sm:p-5 ${
                step.highlight
                  ? "border-brand-300/80 bg-brand-50/50 dark:border-brand-400/35 dark:bg-brand-500/[0.07]"
                  : "border-slate-200/80 bg-white/60 dark:border-white/10 dark:bg-white/[0.02]"
              }`}
            >
              <h4 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">{step.title}</h4>
              {step.desc && <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{step.desc}</p>}
              <ul className="mt-3 space-y-2.5">
                {step.items.map((item, itemIndex) => (
                  <li
                    key={`${step.title}-${itemIndex}`}
                    className="flex gap-2.5 text-sm leading-relaxed break-words text-slate-700 dark:text-slate-300"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500 dark:bg-brand-300"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default RequirementTimeline;
