"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RoleLogo, type RoleAccent, type RoleId } from "../RoleLogos";
import styles from "./Policy.module.css";
import { pad2, prefersReducedMotion } from "./motionUtils";

type Branch = {
  key: "role" | "uniform" | "process";
  title: string;
  items: string[];
  color: string;
};

const BRANCH_POSE = [
  styles.mindBranchLeft,
  styles.mindBranchCenter,
  styles.mindBranchRight,
];

/**
 * 3D perspective requirements mind map: a raised central hub projects glowing
 * beam paths down to three accent-lit branch slabs that fan in perspective,
 * with GSAP beam-draw and stagger reveals. Content stays visible without JS
 * and under reduced motion.
 */
export function RequirementMindmap({
  roleId,
  roleTitle,
  roleItems,
  uniformItems,
  processItems,
  labels,
  accent,
}: {
  roleId: RoleId;
  roleTitle: string;
  roleItems: string[];
  uniformItems: string[];
  processItems: string[];
  labels: {
    center: string;
    roleBranch: string;
    uniformBranch: string;
    processBranch: string;
  };
  accent: RoleAccent;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const accentStyle = { "--role": accent.hex } as CSSProperties;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const trigger = {
        trigger: root,
        start: "top 72%",
        once: true,
        invalidateOnRefresh: true,
      } as const;

      gsap.from("[data-mind-hub]", {
        opacity: 0,
        y: 20,
        scale: 0.93,
        rotateX: 10,
        transformOrigin: "center bottom",
        duration: 0.68,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: trigger,
      });

      gsap.fromTo(
        "[data-mind-beam]",
        { strokeDashoffset: 1 },
        {
          strokeDashoffset: 0,
          duration: 0.95,
          stagger: 0.13,
          ease: "power2.out",
          scrollTrigger: trigger,
        },
      );

      gsap.from("[data-mind-branch]", {
        opacity: 0,
        y: 40,
        rotateX: 9,
        transformOrigin: "center top",
        duration: 0.78,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: trigger,
      });

      gsap.from("[data-mind-item]", {
        opacity: 0,
        y: 10,
        duration: 0.45,
        stagger: 0.032,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 62%",
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [roleId]);

  const branches: Branch[] = [
    { key: "role", title: labels.roleBranch, items: roleItems, color: accent.hex },
    { key: "uniform", title: labels.uniformBranch, items: uniformItems, color: "#14b8a6" },
    { key: "process", title: labels.processBranch, items: processItems, color: "#0ea5e9" },
  ];

  return (
    <div ref={rootRef} className={styles.mind} style={accentStyle}>
      <div className={styles.mindFloor} aria-hidden="true" />
      <div className={styles.mindGlow} aria-hidden="true" />

      <div className={styles.mindInner}>
        <div className={styles.mindHubWrap}>
          <div className={styles.mindHub} data-mind-hub>
            <RoleLogo roleId={roleId} className={styles.mindHubLogo} />
            <div className={styles.mindHubText}>
              <p className={styles.mindHubLabel}>{labels.center}</p>
              <p className={styles.mindHubTitle}>{roleTitle}</p>
            </div>
          </div>
        </div>

        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className={styles.mindBeams}
          aria-hidden="true"
        >
          <path
            className={styles.mindBeamGlow}
            data-mind-beam
            d="M500 0 C500 58 166 40 166 100"
            pathLength={1}
            strokeDasharray={1}
            stroke={accent.hex}
          />
          <path
            className={styles.mindBeamPath}
            data-mind-beam
            d="M500 0 C500 58 166 40 166 100"
            pathLength={1}
            strokeDasharray={1}
            stroke={accent.hex}
          />
          <path
            className={styles.mindBeamGlow}
            data-mind-beam
            d="M500 0 L500 100"
            pathLength={1}
            strokeDasharray={1}
            stroke="#14b8a6"
          />
          <path
            className={styles.mindBeamPath}
            data-mind-beam
            d="M500 0 L500 100"
            pathLength={1}
            strokeDasharray={1}
            stroke="#14b8a6"
          />
          <path
            className={styles.mindBeamGlow}
            data-mind-beam
            d="M500 0 C500 58 834 40 834 100"
            pathLength={1}
            strokeDasharray={1}
            stroke="#0ea5e9"
          />
          <path
            className={styles.mindBeamPath}
            data-mind-beam
            d="M500 0 C500 58 834 40 834 100"
            pathLength={1}
            strokeDasharray={1}
            stroke="#0ea5e9"
          />
        </svg>

        <span className={styles.mindMobileLine} aria-hidden="true" />

        <div className={styles.mindBranches}>
          {branches.map((branch, index) => (
            <div
              key={branch.key}
              className={styles.mindBranchSlot}
              data-mind-branch
            >
              <section
                tabIndex={0}
                aria-label={branch.title}
                className={`${styles.mindBranch} ${BRANCH_POSE[index]}`}
                style={{ "--branch": branch.color } as CSSProperties}
              >
                <div className={styles.mindBranchHead}>
                  <h4 className={styles.mindBranchTitle}>
                    <span className={styles.mindBranchIcon} aria-hidden="true" />
                    {branch.title}
                  </h4>
                  <span className={styles.mindBranchCount}>
                    {pad2(branch.items.length)}
                  </span>
                </div>

                <ul className={styles.mindList}>
                  {branch.items.map((item, itemIndex) => (
                    <li
                      key={itemIndex}
                      className={styles.mindItem}
                      data-mind-item
                    >
                      <span className={styles.mindItemDot} aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <span className={styles.mindBranchBar} aria-hidden="true" />
              </section>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
