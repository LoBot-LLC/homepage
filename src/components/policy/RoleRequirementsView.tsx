"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../Providers";
import { ROLE_ACCENTS, ROLE_IDS, RoleLogo, type RoleId } from "../RoleLogos";
import { RequirementMindmap } from "./RequirementMindmap";
import { RequirementTimeline, type RequirementTimelineStage } from "./RequirementTimeline";
import { RoleEmblem3D } from "./RoleEmblem3D";
import styles from "./Policy.module.css";
import { pad2, prefersReducedMotion } from "./motionUtils";

function ReturnIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.8" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.8" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.8" />
      <path d="M17 14v6M14 17h6" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H6" />
      <path d="M11.5 6l-6 6 6 6" />
    </svg>
  );
}

export function RoleRequirementsView({
  roleId,
  onBackToRoles,
  onReturnToMenu,
}: {
  roleId: RoleId;
  onBackToRoles: () => void;
  onReturnToMenu: () => void;
}) {
  const { t } = useApp();
  const a = t.policy.applications;
  const accent = ROLE_ACCENTS[roleId];
  const roleIndex = ROLE_IDS.indexOf(roleId);
  const role = t.careers.roles.items[roleIndex];
  const roleItems = a.roles[roleId].items;
  const uniform = a.uniform.items;
  const uniformItems = Object.values(uniform);
  const processItems = a.process.items;
  const rootRef = useRef<HTMLDivElement>(null);

  const accentStyle = {
    "--role": accent.hex,
    "--role-from": accent.from,
    "--role-to": accent.to,
  } as CSSProperties;

  const stages = useMemo<RequirementTimelineStage[]>(
    () => [
      { ...a.stages[0], roleItems: [...roleItems], uniformItems: [uniform.proof] },
      { ...a.stages[1], roleItems: [], uniformItems: [uniform.cv, uniform.respectful] },
      { ...a.stages[2], roleItems: [], uniformItems: [uniform.waitFirst] },
      {
        ...a.stages[3],
        roleItems: [],
        uniformItems: [uniform.chooseMode, uniform.offline, uniform.online],
      },
      { ...a.stages[4], roleItems: [], uniformItems: [uniform.waitFinal] },
    ],
    [a, roleItems, uniform],
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from("[data-detail-emblem]", {
        opacity: 0,
        y: 26,
        scale: 0.95,
        duration: 0.75,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 88%",
          once: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.from("[data-detail-slab]", {
        opacity: 0,
        y: 42,
        rotateX: 6,
        transformOrigin: "center top",
        duration: 0.78,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 84%",
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [roleId]);

  return (
    <div ref={rootRef} className={styles.detail} style={accentStyle}>
      <div className={styles.detailTop} aria-hidden="true">
        <span className={styles.detailTopNum}>
          {pad2(roleIndex + 1)} / {pad2(ROLE_IDS.length)}
        </span>
        <span className={styles.detailTopLine} />
        <span className={styles.detailTopTag}>{role.dept}</span>
      </div>

      <div className={styles.detailGrid}>
        <aside className={styles.detailAside}>
          <div className={styles.emblemStage} data-detail-emblem aria-hidden="true">
            <span className={styles.emblemHalo} />
            <span className={styles.emblemRingA} />
            <span className={styles.emblemRingB} />
            <div className={styles.emblemFrame}>
              <RoleEmblem3D roleId={roleId} className={styles.emblemCanvas} />
            </div>
            <RoleLogo roleId={roleId} className={styles.emblemBadge} />
            <span className={styles.emblemBase} />
          </div>

          <div className={styles.detailHeader}>
            <span className={styles.detailDept}>{role.dept}</span>
            <h2 className={styles.detailTitle}>{role.title}</h2>
            <p className={styles.detailDesc}>{role.desc}</p>
            <div className={styles.detailChips}>
              <span className={styles.chip}>{t.careers.roles.type}</span>
              {role.tracks.map((track) => (
                <span key={track} className={styles.chip}>
                  {track}
                </span>
              ))}
              {role.levels?.map((level) => (
                <span key={level} className={`${styles.chip} ${styles.chipBrand}`}>
                  {level}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.detailActions}>
            <button
              type="button"
              data-testid="return-to-menu"
              onClick={onReturnToMenu}
              className={styles.btnReturn}
            >
              <span className={styles.btnIcon} aria-hidden="true">
                <ReturnIcon />
              </span>
              {a.returnToMenu}
            </button>
            <button
              type="button"
              data-testid="back-to-roles"
              onClick={onBackToRoles}
              className={styles.btnBack}
            >
              <span className={styles.btnIcon} aria-hidden="true">
                <BackIcon />
              </span>
              {a.backToRoles}
            </button>
          </div>
        </aside>

        <div className={styles.detailDeck}>
          <section
            className={styles.reqSlab}
            data-detail-slab
            aria-labelledby="role-specific-heading"
          >
            <div className={styles.slabHead}>
              <div>
                <h3 id="role-specific-heading" className={styles.slabTitle}>
                  {a.roleSpecific}
                </h3>
                <p className={styles.slabHint}>{a.roleSpecificHint}</p>
              </div>
              <span className={styles.slabCount} aria-hidden="true">
                {pad2(roleItems.length)}
              </span>
            </div>

            <ul className={styles.reqList}>
              {roleItems.map((item, index) => (
                <li key={index} className={styles.reqItem}>
                  <span className={styles.reqIndex} aria-hidden="true">
                    {pad2(index + 1)}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className={styles.twoSlabGrid}>
            <section
              className={styles.miniSlab}
              data-detail-slab
              style={{ "--slab-accent": accent.hex } as CSSProperties}
              aria-labelledby="uniform-req-heading"
            >
              <h3 id="uniform-req-heading" className={styles.miniTitle}>
                {a.uniform.title}
              </h3>
              <p className={styles.miniSub}>{a.uniform.subtitle}</p>
              <ul className={styles.miniList}>
                {uniformItems.map((item, index) => (
                  <li key={index} className={styles.miniItem}>
                    <span className={styles.miniMarker} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section
              className={styles.miniSlab}
              data-detail-slab
              style={{ "--slab-accent": "#0ea5e9" } as CSSProperties}
              aria-labelledby="process-tips-heading"
            >
              <h3 id="process-tips-heading" className={styles.miniTitle}>
                {a.process.title}
              </h3>
              <ul className={styles.miniList}>
                {processItems.map((item, index) => (
                  <li key={index} className={styles.miniItem}>
                    <span className={styles.miniMarker} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <section aria-labelledby="role-timeline-heading">
            <div className={styles.sectionSubHead}>
              <span className={styles.chapterLabel} aria-hidden="true">
                {pad2(roleIndex + 1)} · {pad2(ROLE_IDS.length)}
              </span>
              <h3 id="role-timeline-heading" className={styles.subHeading}>
                {a.timelineTitle}
              </h3>
              <p className={styles.subCopy}>{a.timelineSubtitle}</p>
            </div>
            <RequirementTimeline
              stages={stages}
              labels={{ roleTag: a.timelineRoleTag, uniformTag: a.timelineUniformTag }}
              accent={accent}
            />
          </section>

          <section aria-labelledby="role-mindmap-heading">
            <div className={styles.sectionSubHead}>
              <span className={styles.chapterLabel} aria-hidden="true">
                {pad2(roleIndex + 1)} · {pad2(ROLE_IDS.length)}
              </span>
              <h3 id="role-mindmap-heading" className={styles.subHeading}>
                {a.mindmapTitle}
              </h3>
              <p className={styles.subCopy}>{a.mindmapSubtitle}</p>
            </div>
            <RequirementMindmap
              roleId={roleId}
              roleTitle={role.title}
              roleItems={[...roleItems]}
              uniformItems={uniformItems}
              processItems={[...processItems]}
              labels={{
                center: a.mindmapCenter,
                roleBranch: a.mindmapRoleBranch,
                uniformBranch: a.mindmapUniformBranch,
                processBranch: a.mindmapProcessBranch,
              }}
              accent={accent}
            />
          </section>

          <div className={styles.bottomActions}>
            <button type="button" onClick={onReturnToMenu} className={styles.btnReturn}>
              <span className={styles.btnIcon} aria-hidden="true">
                <ReturnIcon />
              </span>
              {a.returnToMenu}
            </button>
            <button type="button" onClick={onBackToRoles} className={styles.btnBack}>
              <span className={styles.btnIcon} aria-hidden="true">
                <BackIcon />
              </span>
              {a.backToRoles}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
