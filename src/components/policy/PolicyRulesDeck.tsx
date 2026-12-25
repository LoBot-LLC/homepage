"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Policy.module.css";
import { RULE_ICON_ORDER, RULE_TONES, RuleGlyph3D } from "./RuleGlyph3D";
import { pad2, prefersReducedMotion } from "./motionUtils";

type Rule = { title: string; desc: string };

/** Fixed asymmetric bento layout: 7 + 5 / 4 + 4 + 4 / 6 + 6. */
const RULE_LAYOUT: Array<{ className: string; wide: boolean }> = [
  { className: `${styles.ruleSpan7} ${styles.ruleWide}`, wide: true },
  { className: `${styles.ruleSpan5} ${styles.ruleDropSm}`, wide: false },
  { className: `${styles.ruleSpan4}`, wide: false },
  { className: `${styles.ruleSpan4} ${styles.ruleDropSm}`, wide: false },
  { className: `${styles.ruleSpan4} ${styles.ruleDropMd}`, wide: false },
  { className: `${styles.ruleSpan6} ${styles.ruleWide}`, wide: true },
  { className: `${styles.ruleSpan6} ${styles.ruleDropSm}`, wide: false },
];

/**
 * Policy tab: all 7 employee rules as a 3D asymmetric fanned monolith deck with
 * oversized outline chapter numerals, extruded CSS-3D icon tokens (no emoji)
 * and GSAP scroll reveals.
 */
export function PolicyRulesDeck({
  active,
  kicker,
  title,
  subtitle,
  items,
}: {
  active: boolean;
  kicker: string;
  title: string;
  subtitle: string;
  items: Rule[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !active || prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const slots = gsap.utils.toArray<HTMLElement>("[data-rule-slot]");
      if (slots.length === 0) return;
      gsap.from(slots, {
        opacity: 0,
        y: 64,
        rotateX: 11,
        transformOrigin: "center top",
        duration: 0.82,
        stagger: 0.075,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: root,
          start: "top 82%",
          once: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, [active]);

  return (
    <section
      id="employees"
      className={`${styles.section} scroll-mt-24`}
      aria-labelledby="policy-employees-title"
    >
      <div ref={rootRef} className={styles.sectionInner}>
        <div className={styles.sectionHead}>
          <div className={styles.sectionHeadMain}>
            <div className={styles.chapterMark}>
              <span className={styles.chapterNum} aria-hidden="true">
                01
              </span>
              <span className={styles.chapterLabel}>{kicker}</span>
            </div>
            <h2 id="policy-employees-title" className={styles.sectionTitle}>
              {title}
            </h2>
            <p className={styles.sectionSubtitle}>{subtitle}</p>
          </div>

          <div className={styles.sectionAside}>
            <div className={styles.countBadge} aria-hidden="true">
              <div className={styles.countText}>
                <span className={styles.countNum}>{pad2(items.length)}</span>
                <span className={styles.countLabel}>01 — {pad2(items.length)}</span>
              </div>
              <div className={styles.countPips}>
                {items.map((item, index) => (
                  <span key={`${item.title}-${index}`} className={styles.countPip} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.deck}>
          <div className={styles.deckFloor} aria-hidden="true" />
          <ol className={styles.deckGrid} style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {items.map((rule, index) => {
              const iconName = RULE_ICON_ORDER[index % RULE_ICON_ORDER.length];
              const tone = RULE_TONES[iconName];
              const layout = RULE_LAYOUT[index % RULE_LAYOUT.length];
              const toneStyle = {
                "--tone-from": tone.from,
                "--tone-to": tone.to,
                "--tone-glow": tone.glow,
              } as CSSProperties;

              return (
                <li
                  key={rule.title}
                  className={`${styles.ruleSlot} ${layout.className}`}
                  data-rule-slot
                >
                  <article className={styles.ruleCard} style={toneStyle}>
                    <span className={styles.ruleSheen} aria-hidden="true" />
                    <span className={styles.ruleCorner} aria-hidden="true" />
                    <span className={styles.ruleNum} aria-hidden="true">
                      {pad2(index + 1)}
                    </span>

                    <div className={styles.ruleBody}>
                      <div className={styles.ruleIconWrap}>
                        <RuleGlyph3D
                          name={iconName}
                          size={layout.wide ? "lg" : "md"}
                          delay={index * -0.7}
                        />
                        <span className={styles.ruleAccentLine} aria-hidden="true" />
                      </div>
                      <h3 className={styles.ruleTitle}>{rule.title}</h3>
                      <p className={styles.ruleDesc}>{rule.desc}</p>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
