"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useApp } from "../Providers";
import { PageHero, Section, SectionHeader } from "../ui";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import { ApplicantRolesExplorer } from "../policy/ApplicantRolesExplorer";

const employeeIcons = ["🤝", "✅", "🚭", "🛡️", "🔒", "🤫", "🎉"];

type PolicyTab = "employees" | "applicants";

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const ex = p.explorer;

  const [activeTab, setActiveTab] = useState<PolicyTab>("employees");
  const menuRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Respect URL hash navigation (#employees / #applicants)
  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#applicants") {
        setActiveTab("applicants");
      } else if (window.location.hash === "#employees") {
        setActiveTab("employees");
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  // Fluid GSAP transition when switching Policy tabs
  useEffect(() => {
    if (!contentRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "transform" }
      );
    }, contentRef);
    return () => ctx.revert();
  }, [activeTab]);

  const switchTab = (tab: PolicyTab) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${tab}`);
    }
  };

  const handleReturnToMenu = () => {
    setActiveTab("employees");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "#policy-menu");
    }
    menuRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PageHero
        eyebrow={p.eyebrow}
        title={p.title}
        subtitle={p.subtitle}
        sceneVariant="policy"
      />

      {/* Policy Tab Menu */}
      <div
        id="policy-menu"
        ref={menuRef}
        className="scroll-mt-20 border-b border-slate-200/70 bg-white/55 backdrop-blur-xl dark:border-white/10 dark:bg-[#050b12]/55"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row lg:px-8">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {ex.menuHint}
          </p>
          <div
            role="tablist"
            aria-label={p.eyebrow}
            className="inline-flex rounded-2xl border border-slate-200/90 bg-slate-100/85 p-1.5 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "employees"}
              data-testid="policy-tab-employees"
              onClick={() => switchTab("employees")}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                activeTab === "employees"
                  ? "bg-white text-brand-700 shadow-sm dark:bg-brand-500 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {ex.tabEmployees}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "applicants"}
              data-testid="policy-tab-applicants"
              onClick={() => switchTab("applicants")}
              className={`rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                activeTab === "applicants"
                  ? "bg-white text-brand-700 shadow-sm dark:bg-brand-500 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {ex.tabApplicants}
            </button>
          </div>
        </div>
      </div>

      <div ref={contentRef}>
        {activeTab === "employees" ? (
          <Section id="employees">
            <SectionHeader title={p.employees.title} subtitle={p.employees.subtitle} />
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
              {p.employees.items.map((rule, i) => (
                <Tilt3DCard key={rule.title} className="rounded-3xl">
                  <div className="card card-hover h-full">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-2xl dark:bg-brand-500/10">
                        {employeeIcons[i % employeeIcons.length]}
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-300 dark:text-white/20">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                      {i + 1}. {rule.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {rule.desc}
                    </p>
                  </div>
                </Tilt3DCard>
              ))}
            </div>

            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => switchTab("applicants")}
                className="btn-primary px-6 py-3.5"
              >
                {ex.tabApplicants} →
              </button>
            </div>
          </Section>
        ) : (
          <Section id="applicants" className="bg-slate-50/40 dark:bg-white/[0.01]">
            <SectionHeader title={p.applicants.title} subtitle={p.applicants.subtitle} />
            <div className="mt-10">
              <ApplicantRolesExplorer onReturnToMenu={handleReturnToMenu} />
            </div>
          </Section>
        )}
      </div>
    </>
  );
}
