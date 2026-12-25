"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RoleAccent } from "../RoleLogos";
import styles from "./Policy.module.css";
import { pad2, prefersReducedMotion } from "./motionUtils";

export type RequirementTimelineStage = {
  title: string;
  desc: string;
  roleItems: string[];
  uniformItems: string[];
};

/**
 * 3D stepped / isometric application timeline. Each stage slab is a numbered
 * monolith marching diagonally down the rail; vertical scroll scrubs the
 * progress beam and connector segments, and stages reveal with a 3D tilt.
 * Reduced motion shows the full static rail and all content.
 */
export function RequirementTimeline({
  stages,
  labels,
  accent,
}: {
  stages: RequirementTimelineStage[];
  labels: { roleTag: string; uniformTag: string };
  accent: RoleAccent;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const accentStyle = {
    "--role": accent.hex,
    "--role-from": accent.from,
    "--role-to": accent.to,
  } as CSSProperties;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-tl-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 72%",
            end: "bottom 82%",
            scrub: 1,
            invalidateOnRefresh: true,
          },
        },
      );

      gsap.utils.toArray<HTMLElement>("[data-tl-beam]").forEach((beam) => {
        gsap.fromTo(
          beam,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: beam,
              start: "top 88%",
              end: "top 62%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      gsap.from("[data-tl-slot]", {
        opacity: 0,
        y: 46,
        rotateX: 8,
        transformOrigin: "center top",
        duration: 0.76,
        stagger: 0.11,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [stages]);

  return (
    <div ref={rootRef} className={styles.timeline} style={accentStyle}>
      <div className={styles.timelineFloor} aria-hidden="true" />
      <div className={styles.timelineGlow} aria-hidden="true" />

      <div className={styles.timelineTrack} aria-hidden="true">
        <span className={styles.timelineFill} data-tl-fill />
      </div>

      <ol className={styles.timelineList}>
        {stages.map((stage, index) => (
          <li
            key={`${index}-${stage.title}`}
            className={styles.timelineItem}
            data-tl-slot
            style={{ "--step": index } as CSSProperties}
          >
            <span className={styles.timelineMarker} aria-hidden="true">
              {pad2(index + 1)}
            </span>
            <span className={styles.timelineBeam} data-tl-beam aria-hidden="true" />

            <div className={styles.stageSlab}>
              <span className={styles.stageIndex} aria-hidden="true">
                {pad2(index + 1)}
              </span>
              <h4 className={styles.stageTitle}>{stage.title}</h4>
              <p className={styles.stageDesc}>{stage.desc}</p>

              {stage.roleItems.length > 0 && (
                <div className={styles.stageBlock}>
                  <span className={`${styles.stageTag} ${styles.stageTagRole}`}>
                    {labels.roleTag}
                  </span>
                  <ul className={styles.stageList}>
                    {stage.roleItems.map((item, itemIndex) => (
                      <li key={itemIndex} className={styles.stageLi}>
                        <span className={`${styles.stageDot}`} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {stage.uniformItems.length > 0 && (
                <div className={styles.stageBlock}>
                  <span className={`${styles.stageTag} ${styles.stageTagUniform}`}>
                    {labels.uniformTag}
                  </span>
                  <ul className={styles.stageList}>
                    {stage.uniformItems.map((item, itemIndex) => (
                      <li key={itemIndex} className={styles.stageLi}>
                        <span
                          className={`${styles.stageDot} ${styles.stageDotUniform}`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
