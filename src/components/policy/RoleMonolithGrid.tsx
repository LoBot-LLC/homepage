"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useApp } from "../Providers";
import { ROLE_ACCENTS, ROLE_IDS, RoleLogo, type RoleId } from "../RoleLogos";
import styles from "./Policy.module.css";
import { hasFinePointer, pad2, prefersReducedMotion } from "./motionUtils";

const POSE_CLASSES = [styles.poseLeft, styles.poseCenter, styles.poseRight];

function RoleMonolith({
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
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    if (prefersReducedMotion() || !hasFinePointer()) return;

    gsap.set(el, { transformPerspective: 1200, transformStyle: "preserve-3d" });
    const rotationX = gsap.quickTo(el, "rotationX", { duration: 0.32, ease: "power2.out" });
    const rotationY = gsap.quickTo(el, "rotationY", { duration: 0.32, ease: "power2.out" });

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotationY(px * 8);
      rotationX(-py * 8);
      el.style.setProperty("--mx", `${Math.round((px + 0.5) * 100)}%`);
      el.style.setProperty("--my", `${Math.round((py + 0.5) * 100)}%`);
    };
    const handleLeave = () => {
      rotationX(0);
      rotationY(0);
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };

    el.addEventListener("pointermove", handleMove);
    el.addEventListener("pointerleave", handleLeave);
    el.addEventListener("pointercancel", handleLeave);
    return () => {
      el.removeEventListener("pointermove", handleMove);
      el.removeEventListener("pointerleave", handleLeave);
      el.removeEventListener("pointercancel", handleLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "transform,transformPerspective,transformStyle" });
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };
  }, []);

  const cardStyle = {
    "--role": accent.hex,
    "--role-from": accent.from,
    "--role-to": accent.to,
  } as CSSProperties;

  return (
    <li className={styles.monolithSlot} data-role-slot>
      <div className={`${styles.monolithPose} ${POSE_CLASSES[index % POSE_CLASSES.length]}`}>
        <button
          ref={buttonRef}
          type="button"
          data-testid={`role-card-${roleId}`}
          onClick={() => onSelect(roleId)}
          className={styles.monolith}
          style={cardStyle}
        >
          <span className={styles.monolithShadow} aria-hidden="true" />
          <span className={styles.monolithBack} aria-hidden="true" />
          <span className={styles.monolithFace} aria-hidden="true" />
          <span className={styles.monolithGlare} aria-hidden="true" />
          <span className={styles.monolithFrame} aria-hidden="true" />
          <span className={styles.monolithRail} aria-hidden="true">
            {role.dept}
          </span>

          <div className={styles.monolithBody}>
            <div className={styles.monolithTop}>
              <RoleLogo roleId={roleId} className={styles.monolithLogo} />
              <span className={styles.monolithType}>{typeLabel}</span>
            </div>

            <span className={styles.monolithNum} aria-hidden="true">
              {pad2(index + 1)}
            </span>

            <span className={styles.monolithDept}>{role.dept}</span>
            <h3 className={styles.monolithTitle}>{role.title}</h3>
            <p className={styles.monolithDesc}>{role.desc}</p>

            {role.tracks.length > 0 && (
              <div className={styles.monolithTags}>
                {role.tracks.map((track) => (
                  <span key={track} className={styles.monolithTag}>
                    {track}
                  </span>
                ))}
              </div>
            )}

            <span className={styles.monolithCta}>
              {viewLabel}
              <span className={styles.monolithArrow} aria-hidden="true">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h13" />
                  <path d="M12.5 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </div>
        </button>
      </div>
    </li>
  );
}

/**
 * Applications tab: all 7 LoBot roles as tall 3D holographic monoliths in a
 * perspective grid with per-role accents, GSAP pointer tilt, glare tracking
 * and a staggered 3D scroll reveal.
 */
export function RoleMonolithGrid({
  active,
  onSelect,
}: {
  active: boolean;
  onSelect: (roleId: RoleId) => void;
}) {
  const { t } = useApp();
  const a = t.policy.applications;
  const gridRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = gridRef.current;
    if (!root || !active || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const slots = gsap.utils.toArray<HTMLElement>("[data-role-slot]");
      if (slots.length === 0) return;
      gsap.from(slots, {
        opacity: 0,
        y: 74,
        rotateX: 13,
        scale: 0.96,
        transformOrigin: "center top",
        duration: 0.88,
        stagger: 0.085,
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
  }, [active]);

  return (
    <div className={styles.rolesBlock}>
      <div className={styles.rolesIntro}>
        <h3 className={styles.rolesTitle}>{a.rolesTitle}</h3>
        <p className={styles.rolesSubtitle}>{a.rolesSubtitle}</p>
        <p className={styles.rolesIntroNote}>{a.intro}</p>
      </div>

      <div className={styles.rolesBlock}>
        <div className={styles.monolithFloor} aria-hidden="true" />
        <ol
          ref={gridRef}
          className={styles.monolithGrid}
          style={{ listStyle: "none", margin: 0, padding: 0 }}
        >
          {ROLE_IDS.map((roleId, index) => (
            <RoleMonolith
              key={roleId}
              roleId={roleId}
              index={index}
              typeLabel={t.careers.roles.type}
              viewLabel={a.viewRequirements}
              onSelect={onSelect}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
