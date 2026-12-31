"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "../Providers";
import { PageHero, Section, SectionHead } from "../ui";
import { Chapter, Parallax, Reveal } from "../fx/motion";
import { FloatPanel } from "../fx/FloatPanel";
import { Glyph } from "../Glyphs";
import { ZoneTag } from "../world/ZoneInstruments";
import { ApplicantsExplorer } from "../policy/ApplicantsExplorer";
import { clearZonePairings, refreshZonePairings, setZoneSectionPairings } from "@/lib/zone-pairing";

const RULE_GLYPHS = ["handshake", "check", "nosmoke", "shield", "lock", "whisper", "party"];

/** Mono zone call-sign for a paired section head (decorative, matches ZoneTag's Z-0x). */
function ZoneCallSign({ zone, name }: { zone: number; name: string }) {
  return (
    <p
      className="mb-4 flex items-center gap-2 font-mono text-[9.5px] tracking-[0.24em] text-[var(--ink-mute)] uppercase"
      aria-hidden="true"
    >
      <span className="hud-dot" aria-hidden="true" />
      Z-0{zone} · {name}
    </p>
  );
}

export function PolicyContent() {
  const { t } = useApp();
  const p = t.policy;
  const pathname = usePathname();

  // Explicit zone ↔ section pairings for the 3D world: the policy document is
  // the origin anchor (Z-00), the employee conduct rules live against the
  // fracture hazards (Z-01), and the applicant constellation maps to the
  // lattice (Z-02). Cleared on unmount so the next route starts clean.
  useEffect(() => {
    setZoneSectionPairings([
      { zone: 0, sectionId: "policy-hero" },
      { zone: 1, sectionId: "employees" },
      { zone: 2, sectionId: "applicants" },
    ]);
    refreshZonePairings();
    return () => {
      clearZonePairings();
    };
  }, [pathname]);

  return (
    <div className="relative">
      <div id="policy-hero" data-zone="origin">
        <PageHero index="P1" eyebrow={p.eyebrow} title={p.title} subtitle={p.subtitle}>
          <ZoneTag zone="origin" label={p.eyebrow} hint={t.product.problem.mapHint} />
        </PageHero>
      </div>

      <Chapter index={1} id="employees" label="Employees">
        <Section className="pt-4">
          <ZoneCallSign zone={1} name="fracture" />
          <SectionHead index="01" title={p.employees.title} subtitle={p.employees.subtitle} />
          <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:items-start">
            <span
              className="pointer-events-none absolute top-1/2 left-0 hidden h-px w-full bg-gradient-to-r from-transparent via-teal-400/20 to-transparent lg:block"
              aria-hidden="true"
            />
            {p.employees.items.map((rule, index) => (
              <Reveal
                key={rule.title}
                delay={index * 0.05}
                y={28}
                className={`relative ${["lg:mt-0", "lg:mt-10", "lg:mt-4"][index % 3] ?? ""}`}
              >
                <Parallax distance={[20, 38, 28][index % 3] ?? 26}>
                  <FloatPanel
                    max={7}
                    lift={18}
                    tether
                    wrapperClassName="h-full"
                    className="hud-frame transmission relative h-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-[color-mix(in_oklab,var(--page)_68%,transparent)] p-6 shadow-[0_26px_76px_-46px_rgba(0,0,0,0.7)] backdrop-blur-md"
                  >
                    <span className="hud-strip pointer-events-none absolute inset-x-6 top-2.5 opacity-55" aria-hidden="true" />
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-400/25 bg-teal-400/10 text-teal-300">
                        <Glyph name={RULE_GLYPHS[index % RULE_GLYPHS.length]} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.24em] text-[var(--ink-mute)]" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h3 className="mt-5 text-[1rem] font-semibold text-[var(--ink)]">
                      <span className="text-teal-300/70">{index + 1}.</span> {rule.title}
                    </h3>
                    <p className="mt-2 text-[0.88rem] leading-relaxed text-[var(--ink-soft)]">{rule.desc}</p>
                  </FloatPanel>
                </Parallax>
              </Reveal>
            ))}
          </div>
        </Section>
      </Chapter>

      <Chapter index={2} id="applicants" label="Applicants">
        <Section>
          <ZoneCallSign zone={2} name="lattice" />
          <SectionHead index="02" title={p.applicants.title} subtitle={p.applicants.subtitle} />
          <ApplicantsExplorer />
        </Section>
      </Chapter>
    </div>
  );
}
