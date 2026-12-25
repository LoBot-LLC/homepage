"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import gsap from "gsap";
import { useApp } from "../Providers";
import { NumberBadge, PageHero, Section, SectionHeader } from "../ui";
import { ROLE_ACCENTS, ROLE_IDS, RoleLogo, type RoleId } from "../RoleLogos";
import { RoleRequirementsView } from "../policy/RoleRequirementsView";

const employeeIcons = ["🤝", "✅", "🚭", "🛡️", "🔒", "🤫", "🎉"];

type TabId = "policy" | "applicants";

function parseHash(hash: string): { tab: TabId; role: RoleId | null } {
  const clean = hash.replace(/^#/, "");
  if (clean === "applicants") return { tab: "applicants", role: null };
  if (clean.startsWith("applicants/")) {
    const candidate = clean.slice("applicants/".length);
    if ((ROLE_IDS as readonly string[]).includes(candidate)) {
      return { tab: "applicants", role: candidate as RoleId };
    }
    return { tab: "applicants", role: null };
  }
  return { tab: "policy", role: null };
}

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function RoleCard({
  roleId,
  index,
  typeLabel,
  viewLabel,
  onSelect,
}: {
  roleId: RoleId;
  index: number;
  typeLabel: string;
  viewLabel: string;
  onSelect: (roleId: RoleId) => void;
}) {
  const { t } = useApp();
  const role = t.careers.roles.items[index];
  const accent = ROLE_ACCENTS[roleId];
  const cardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    gsap.set(el, { transformPerspective: 900, transformStyle: "preserve-3d" });
    const rotationX = gsap.quickTo(el, "rotationX", { duration: 0.35, ease: "power2.out" });
    const rotationY = gsap.quickTo(el, "rotationY", { duration: 0.35, ease: "power2.out" });

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotationY(px * 9);
      rotationX(-py * 9);
    };
    const handleLeave = () => {
      rotationX(0);
      rotationY(0);
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);
    return () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform,transformPerspective,transformStyle" });
    };
  }, []);

  return (
    <button
      ref={cardRef}
      type="button"
      data-testid={`role-card-${roleId}`}
      onClick={() => onSelect(roleId)}
      className="card group relative flex h-full w-full flex-col items-start gap-4 overflow-hidden p-6 text-left transition-[border-color,box-shadow] duration-200 ease-out outline-none will-change-transform hover:border-[var(--role-accent)] hover:shadow-[0_18px_44px_rgba(15,23,42,0.12)] focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:hover:shadow-[0_18px_44px_rgba(0,0,0,0.45)] dark:focus-visible:ring-offset-[#05070d]"
      style={{ "--role-accent": accent.hex } as CSSProperties}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 h-40 w-40 rounded-full opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 motion-reduce:transition-none"
        style={{ background: `radial-gradient(circle, ${accent.hex}33, transparent 70%)` }}
      />

      <div className="flex w-full items-start justify-between gap-4">
        <RoleLogo roleId={roleId} className="h-14 w-14 shrink-0 drop-shadow-sm" />
        <span className="font-mono text-xs font-bold text-slate-300 dark:text-white/20">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="relative">
        <p
          className="text-[11px] font-bold tracking-[0.16em] uppercase"
          style={{ color: accent.hex }}
        >
          {role.dept}
        </p>
        <h3 className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
          {role.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{role.desc}</p>
      </div>

      <div className="relative mt-auto flex w-full flex-wrap items-center gap-2 pt-2">
        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
          {typeLabel}
        </span>
        {role.tracks.map((track) => (
          <span
            key={track}
            className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-white/15 dark:text-slate-300"
          >
            {track}
          </span>
        ))}
      </div>

      <span
        className="relative inline-flex items-center gap-1.5 text-sm font-semibold transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
        style={{ color: accent.hex }}
      >
        {viewLabel}
        <span aria-hidden="true">→</span>
      </span>
    </button>
  );
}

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const a = p.applications;

  const [activeTab, setActiveTab] = useState<TabId>("policy");
  const [selectedRole, setSelectedRole] = useState<RoleId | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const scrollToId = useCallback((id: string) => {
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const clean = window.location.hash.replace(/^#/, "");
      const next = parseHash(window.location.hash);
      setActiveTab(next.tab);
      setSelectedRole(next.role);
      if (next.tab === "applicants") scrollToId("applicants");
      else if (clean === "employees") scrollToId("employees");
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, [scrollToId]);

  const writeHash = useCallback((hash: string) => {
    if (window.location.hash === hash) return;
    window.history.pushState(null, "", hash);
  }, []);

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    setSelectedRole(null);
    writeHash(tab === "applicants" ? "#applicants" : "#employees");
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % 2;
    else if (event.key === "ArrowLeft") nextIndex = (index + 2) % 2;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = 1;
    if (nextIndex === null) return;
    event.preventDefault();
    selectTab(nextIndex === 0 ? "policy" : "applicants");
    tabRefs.current[nextIndex]?.focus();
  };

  const openRole = (roleId: RoleId) => {
    setActiveTab("applicants");
    setSelectedRole(roleId);
    writeHash(`#applicants/${roleId}`);
    scrollToId("applicants");
  };

  const backToRoles = () => {
    setSelectedRole(null);
    writeHash("#applicants");
    scrollToId("applicants");
  };

  const returnToMenu = () => {
    setSelectedRole(null);
    setActiveTab("policy");
    writeHash("#employees");
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
      tabRefs.current[0]?.focus({ preventScroll: true });
    });
  };

  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "policy", label: p.tabs.policy },
    { id: "applicants", label: p.tabs.applicants },
  ];

  return (
    <>
      <PageHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <div
        ref={tabsRef}
        className="scroll-mt-24 border-b border-slate-200/70 dark:border-white/10"
      >
        <div className="mx-auto flex max-w-7xl justify-center px-4 pt-9 sm:px-6 lg:px-8">
          <div
            role="tablist"
            aria-label={p.tabs.label}
            className="inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/85 p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.05)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.045] dark:shadow-none"
          >
            {tabs.map((tab, index) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    tabRefs.current[index] = node;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.id}`}
                  data-testid={`policy-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-[color,background-color,box-shadow,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${
                    selected
                      ? "bg-gradient-to-r from-brand-500 to-emerald-500 text-white shadow-[0_10px_24px_-8px_rgba(20,184,166,0.6)]"
                      : "text-slate-600 hover:bg-brand-50/70 hover:text-brand-700 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-brand-300"
                  }`}
                >
                  {tab.id === "policy" ? (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 3 4 6v6c0 4.4 3.4 8.1 8 9 4.6-.9 8-4.6 8-9V6l-8-3Z" />
                    </svg>
                  ) : (
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M19 8v6M22 11h-6" />
                    </svg>
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        role="tabpanel"
        id="panel-policy"
        aria-labelledby="tab-policy"
        hidden={activeTab !== "policy"}
      >
        <Section id="employees">
          <SectionHeader title={p.employees.title} subtitle={p.employees.subtitle} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {p.employees.items.map((rule, i) => (
              <div key={rule.title} className="card card-hover">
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
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{rule.desc}</p>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <div
        role="tabpanel"
        id="panel-applicants"
        aria-labelledby="tab-applicants"
        hidden={activeTab !== "applicants"}
      >
        <Section id="applicants" className="bg-slate-50/75 dark:bg-white/[0.015]">
          {selectedRole ? (
            <RoleRequirementsView
              key={selectedRole}
              roleId={selectedRole}
              onBackToRoles={backToRoles}
              onReturnToMenu={returnToMenu}
            />
          ) : (
            <>
              <SectionHeader title={p.applicants.title} subtitle={p.applicants.subtitle} />
              <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {a.intro}
              </p>

              <div className="mx-auto mt-14 max-w-6xl">
                <div className="max-w-2xl">
                  <h3 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {a.rolesTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {a.rolesSubtitle}
                  </p>
                </div>

                <div className="mt-8 grid gap-5 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-3">
                  {ROLE_IDS.map((roleId, index) => (
                    <RoleCard
                      key={roleId}
                      roleId={roleId}
                      index={index}
                      typeLabel={t.careers.roles.type}
                      viewLabel={a.viewRequirements}
                      onSelect={openRole}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </Section>
      </div>
    </>
  );
}
