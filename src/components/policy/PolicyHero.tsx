"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ROLE_IDS, RoleLogo } from "../RoleLogos";
import styles from "./Policy.module.css";
import { prefersReducedMotion } from "./motionUtils";

/** Deterministic orbital placement for all 7 role logos around the core. */
const SATELLITES = ROLE_IDS.map((roleId, index) => {
  const angle = ((-90 + index * (360 / ROLE_IDS.length)) * Math.PI) / 180;
  const radius = index % 2 === 0 ? 35 : 27;
  return {
    roleId,
    left: 50 + Math.cos(angle) * radius,
    top: 50 + Math.sin(angle) * radius,
    delay: -(index * 0.85),
  };
});

/**
 * Full-bleed dark-teal / deep-space hero with CSS-3D orbital rings, a glowing
 * core, floating role-logo satellites, extruded display typography and a
 * scroll-scrubbed depth parallax. Content is fully visible without JS/reduced
 * motion; GSAP only animates at runtime.
 */
export function PolicyHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (prefersReducedMotion()) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.from("[data-hero='kicker']", {
        opacity: 0,
        y: 16,
        duration: 0.55,
        ease: "power3.out",
      });
      gsap.from("[data-hero='index']", {
        opacity: 0,
        x: 18,
        duration: 0.55,
        delay: 0.08,
        ease: "power3.out",
      });
      gsap.fromTo(
        "[data-hero='orbit']",
        { scale: 0.86, rotateZ: -8 },
        { scale: 1, rotateZ: 0, duration: 1.25, ease: "power3.out" },
      );
      gsap.from("[data-hero='logo']", {
        opacity: 0,
        scale: 0.45,
        y: 18,
        duration: 0.7,
        stagger: 0.07,
        delay: 0.25,
        ease: "back.out(1.4)",
      });
      gsap.from("[data-hero='title']", {
        opacity: 0,
        y: 54,
        rotateX: 9,
        transformPerspective: 1000,
        transformOrigin: "left bottom",
        duration: 0.9,
        delay: 0.06,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      gsap.from("[data-hero='rule']", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.8,
        delay: 0.45,
        ease: "power3.out",
      });
      gsap.from("[data-hero='aside']", {
        opacity: 0,
        x: 26,
        duration: 0.75,
        delay: 0.22,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });
      gsap.from("[data-hero='cue']", {
        opacity: 0,
        y: 14,
        duration: 0.6,
        delay: 0.55,
        ease: "power3.out",
      });

      // Depth parallax while the hero scrolls away.
      gsap.to("[data-hero='orbit']", {
        y: 96,
        rotateZ: 4,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      gsap.to("[data-hero='numeral']", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
      gsap.to("[data-hero='main']", {
        y: 46,
        opacity: 0.55,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className={styles.hero} aria-labelledby="policy-hero-title">
      <div className={styles.heroScene} aria-hidden="true">
        <span className={styles.heroNumeral} data-hero="numeral">
          07
        </span>
        <div className={styles.orbitSystem} data-hero="orbit">
          <span className={`${styles.orbitRing} ${styles.orbitRingA}`} />
          <span className={`${styles.orbitRing} ${styles.orbitRingB}`} />
          <span className={`${styles.orbitRing} ${styles.orbitRingC}`} />
          <span className={styles.orbitCore} />
          {SATELLITES.map((satellite) => (
            <span
              key={satellite.roleId}
              className={styles.orbitSatellite}
              style={
                {
                  left: `${satellite.left}%`,
                  top: `${satellite.top}%`,
                  animationDelay: `${satellite.delay}s`,
                } as CSSProperties
              }
            >
              <span className={styles.orbitLogoWrap} data-hero="logo">
                <RoleLogo roleId={satellite.roleId} className="h-full w-full" />
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.heroInner}>
        <div className={styles.heroMetaRow}>
          <span className={styles.heroKicker} data-hero="kicker">
            <span className={styles.heroKickerLine} aria-hidden="true" />
            <span className={styles.heroKickerDot} aria-hidden="true" />
            {eyebrow}
          </span>
          <span className={styles.heroIndex} data-hero="index" aria-hidden="true">
            <span>01</span>
            <span className={styles.heroIndexBar} />
            <span>07</span>
          </span>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.heroMain} data-hero="main">
            <h1 id="policy-hero-title" className={styles.heroTitle} data-hero="title">
              {title}
            </h1>
            <span className={styles.heroTitleRule} data-hero="rule" aria-hidden="true" />
          </div>

          <div className={styles.heroAside} data-hero="aside">
            {subtitle && <p className={styles.heroSubtitle}>{subtitle}</p>}
            <div className={styles.heroCue} data-hero="cue" aria-hidden="true">
              <span className={styles.heroCueTrack}>
                <span className={styles.heroCueDot} />
              </span>
              <span className={styles.heroCueLines}>
                <span />
                <span />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
