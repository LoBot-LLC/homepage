"use client";

import { useEffect, useState } from "react";
import { useApp } from "../Providers";

const TABS = [
  { id: "employees", labelKey: "employees" },
  { id: "applicants", labelKey: "applicants" },
  { id: "roles", labelKey: "roles" },
] as const;

/**
 * Sticky "Policy" tab menu.
 *
 * It doubles as the anchor the "Return to menu" button of the role explorer
 * scrolls back to, so an applicant can always find their way back to the list
 * of roles.
 */
export function PolicyMenu() {
  const { t } = useApp();
  const p = t.policy;
  const [active, setActive] = useState<string>(TABS[0].id);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = TABS.map((tab) => document.getElementById(tab.id)).filter(
      (element): element is HTMLElement => Boolean(element),
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-150px 0px -55% 0px", threshold: [0.01, 0.2, 0.5] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const go = (id: string) => {
    setActive(id);
    const element = document.getElementById(id);
    if (element && typeof element.scrollIntoView === "function") {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      id="policy-menu"
      className="sticky top-[72px] z-30 scroll-mt-32 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-white/10 dark:bg-[#05070d]/85"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <span className="hidden shrink-0 text-[11px] font-bold tracking-widest text-slate-400 uppercase sm:inline">
          {p.menu.label}
        </span>

        <div className="flex items-center gap-2 overflow-x-auto">
          {TABS.map((tab) => {
            const isActive = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => go(tab.id)}
                data-testid={`policy-tab-${tab.id}`}
                aria-current={isActive ? "true" : undefined}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-brand-500 to-emerald-500 text-white shadow-[0_8px_20px_-8px_rgba(20,184,166,0.7)]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                {p.menu[tab.labelKey]}
              </button>
            );
          })}
        </div>

        <span className="ml-auto hidden shrink-0 text-xs text-slate-400 lg:inline">{p.menu.hint}</span>
      </div>
    </div>
  );
}
