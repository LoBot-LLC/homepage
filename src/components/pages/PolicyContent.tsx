"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useApp } from "../Providers";
import { PageHero, Section, SectionHeader } from "../ui";
import { Emblem3D, type EmblemKind } from "../ui/Emblem3D";
import { Tilt3DCard } from "../motion/Tilt3DCard";
import { ApplicantRolesExplorer } from "../policy/ApplicantRolesExplorer";

const employeeEmblems: EmblemKind[] = ["users", "check", "shield", "lock", "bolt", "globe", "spark"];

type PolicyTab = "employees" | "applicants";

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const ex = p.explorer;

  const [activeTab, setActiveTab] = useState<PolicyTab>("employees");
  const menuRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#applicants") setActiveTab("applicants");
      else if (window.location.hash === "#employees") setActiveTab("employees");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.48, ease: "power3.out", clearProps: "transform" }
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
      <PageHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      {/* Spatial Policy Tab Command Deck */}
      <div id="policy-menu" ref={menuRef} className="scroll-mt-24 px-4 sm:px-6 lg:px-8">
        <div className="monolith hud-corners mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-5 md:flex-row">
          <p className="font-mono text-xs font-semibold tracking-wide text-slate-700 dark:text-teal-100/80">
            {ex.menuHint}
          </p>
          <div
            role="tablist"
            aria-label={p.eyebrow}
            className="inline-flex rounded-xl border border-teal-900/15 bg-white/60 p-1 backdrop-blur-md dark:border-teal-300/20 dark:bg-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "employees"}
              data-testid="policy-tab-employees"
              onClick={() => switchTab("employees")}
              className={`rounded-lg px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase transition-all ${
                activeTab === "employees"
                  ? "bg-brand-600 text-white shadow-md dark:bg-teal-400 dark:text-slate-950"
                  : "text-slate-700 hover:text-teal-700 dark:text-teal-100/80 dark:hover:text-white"
              }`}
            >
              01 // {ex.tabEmployees}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "applicants"}
              data-testid="policy-tab-applicants"
              onClick={() => switchTab("applicants")}
              className={`rounded-lg px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase transition-all ${
                activeTab === "applicants"
                  ? "bg-brand-600 text-white shadow-md dark:bg-teal-400 dark:text-slate-950"
                  : "text-slate-700 hover:text-teal-700 dark:text-teal-100/80 dark:hover:text-white"
              }`}
            >
              02 // {ex.tabApplicants}
            </button>
          </div>
        </div>
      </div>

      <div ref={contentRef}>
        {activeTab === "employees" ? (
          <Section id="employees">
            <SectionHeader eyebrow="01 // CONDUCT" title={p.employees.title} subtitle={p.employees.subtitle} />
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-gsap="stagger">
              {p.employees.items.map((rule, i) => (
                <Tilt3DCard
                  key={rule.title}
                  className={`rounded-[1.5rem] ${i === 6 ? "sm:col-span-2 lg:col-span-3" : ""}`}
                >
                  <div className="monolith monolith-hover group h-full p-7">
                    <div className="flex items-center justify-between">
                      <Emblem3D kind={employeeEmblems[i % employeeEmblems.length]} tone={i === 2 || i === 3 || i === 4 ? "rose" : "teal"} size="md" />
                      <span className="font-mono text-xs font-black text-teal-600/70 dark:text-teal-300/60">
                        RULE // {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-black text-slate-900 dark:text-white">
                      {i + 1}. {rule.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">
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
                className="btn-primary px-7 py-4"
              >
                {ex.tabApplicants} →
              </button>
            </div>
          </Section>
        ) : (
          <Section id="applicants">
            <SectionHeader eyebrow="02 // APPLICANTS" title={p.applicants.title} subtitle={p.applicants.subtitle} />
            <div className="mt-12">
              <ApplicantRolesExplorer onReturnToMenu={handleReturnToMenu} />
            </div>
          </Section>
        )}
      </div>
    </>
  );
}
