"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../Providers";
import { ROLE_IDS, type RoleId } from "../RoleLogos";
import { PolicyHero } from "../policy/PolicyHero";
import { PolicyRulesDeck } from "../policy/PolicyRulesDeck";
import { RoleMonolithGrid } from "../policy/RoleMonolithGrid";
import { RoleRequirementsView } from "../policy/RoleRequirementsView";
import styles from "../policy/Policy.module.css";
import { pad2, prefersReducedMotion } from "../policy/motionUtils";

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

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;

  const [activeTab, setActiveTab] = useState<TabId>("policy");
  const [selectedRole, setSelectedRole] = useState<RoleId | null>(null);

  const tabsRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previousTabIndex = useRef<number | null>(null);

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

  // Sliding GSAP indicator for the 3D prism segmented control.
  useEffect(() => {
    const indicator = indicatorRef.current;
    if (!indicator) return;
    const activeIndex = activeTab === "policy" ? 0 : 1;

    const place = (animate: boolean) => {
      const button = tabRefs.current[activeIndex];
      if (!button) return;
      const x = button.offsetLeft;
      const width = button.offsetWidth;
      if (width === 0) return;
      if (animate && !prefersReducedMotion()) {
        gsap.to(indicator, {
          x,
          width,
          duration: 0.28,
          ease: "power3.out",
          overwrite: true,
        });
      } else {
        gsap.set(indicator, { x, width, overwrite: true });
      }
    };

    const shouldAnimate =
      previousTabIndex.current !== null && previousTabIndex.current !== activeIndex;
    previousTabIndex.current = activeIndex;
    place(shouldAnimate);

    const handleResize = () => place(false);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      gsap.killTweensOf(indicator);
    };
  }, [activeTab, p.tabs.policy, p.tabs.applicants]);

  // Re-measure ScrollTriggers after panels toggle visibility or role detail swaps.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(frame);
  }, [activeTab, selectedRole]);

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
    <div className={styles.page}>
      <PolicyHero eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle} />

      <div ref={tabsRef} className={`${styles.controlBand} scroll-mt-24`}>
        <div className={styles.controlInner}>
          <div className={styles.controlShell}>
            <div className={styles.controlAside}>
              <span className={styles.controlIndex} aria-hidden="true">
                {activeTab === "policy" ? "01" : "02"}
              </span>
              <span className={styles.controlText}>
                <span className={styles.controlLabel}>{p.tabs.label}</span>
                <span className={styles.controlCaption}>
                  {activeTab === "policy" ? p.tabs.policy : p.tabs.applicants}
                </span>
              </span>
            </div>

            <div className={styles.prismOuter}>
              <div
                ref={tablistRef}
                role="tablist"
                aria-label={p.tabs.label}
                className={styles.prismTrack}
              >
                <span ref={indicatorRef} className={styles.prismIndicator} aria-hidden="true" />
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
                      className={`${styles.prismTab} ${selected ? styles.prismTabActive : ""}`}
                    >
                      <span className={styles.prismTabIcon} aria-hidden="true">
                        {tab.id === "policy" ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 3 4 6v6c0 4.4 3.4 8.1 8 9 4.6-.9 8-4.6 8-9V6l-8-3Z" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M19 8v6M22 11h-6" />
                          </svg>
                        )}
                      </span>
                      <span className={styles.prismTabLabel}>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        role="tabpanel"
        id="panel-policy"
        aria-labelledby="tab-policy"
        hidden={activeTab !== "policy"}
      >
        <PolicyRulesDeck
          active={activeTab === "policy"}
          kicker={p.tabs.policy}
          title={p.employees.title}
          subtitle={p.employees.subtitle}
          items={p.employees.items}
        />
      </div>

      <div
        role="tabpanel"
        id="panel-applicants"
        aria-labelledby="tab-applicants"
        hidden={activeTab !== "applicants"}
      >
        <section
          id="applicants"
          className={`${styles.section} scroll-mt-24`}
          aria-labelledby={selectedRole ? undefined : "policy-applicants-title"}
        >
          <div className={styles.sectionInner}>
            {selectedRole ? (
              <RoleRequirementsView
                key={selectedRole}
                roleId={selectedRole}
                onBackToRoles={backToRoles}
                onReturnToMenu={returnToMenu}
              />
            ) : (
              <>
                <div className={styles.sectionHead}>
                  <div className={styles.sectionHeadMain}>
                    <div className={styles.chapterMark}>
                      <span className={styles.chapterNum} aria-hidden="true">
                        02
                      </span>
                      <span className={styles.chapterLabel}>{p.tabs.applicants}</span>
                    </div>
                    <h2 id="policy-applicants-title" className={styles.sectionTitle}>
                      {p.applicants.title}
                    </h2>
                    <p className={styles.sectionSubtitle}>{p.applicants.subtitle}</p>
                  </div>

                  <div className={styles.sectionAside}>
                    <div className={styles.countBadge} aria-hidden="true">
                      <div className={styles.countText}>
                        <span className={styles.countNum}>{pad2(ROLE_IDS.length)}</span>
                        <span className={styles.countLabel}>
                          01 — {pad2(ROLE_IDS.length)}
                        </span>
                      </div>
                      <div className={styles.countPips}>
                        {ROLE_IDS.map((roleId) => (
                          <span key={roleId} className={styles.countPip} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <RoleMonolithGrid
                  active={activeTab === "applicants" && selectedRole === null}
                  onSelect={openRole}
                />
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
