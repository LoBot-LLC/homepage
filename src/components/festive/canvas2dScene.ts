"use client";

/**
 * Animated Canvas 2D festive renderer — for visitors with hardware
 * acceleration switched off, software rasterisers, or a lost WebGL context.
 *
 * This is deliberately NOT a still image: every theme keeps a layered 2.5D
 * environment in continuous motion with parallax and click-triggered bursts,
 * projected with simple depth scaling so it reads as a 3D stage without
 * touching WebGL or Three.js.
 */
import { gsap } from "@/lib/gsap";
import type { FestiveSceneHandle, PointerState, SceneConfig } from "./types";

export type Canvas2DTheme = "cny" | "christmas" | "halloween" | "reunion";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
};

const PALETTES: Record<Canvas2DTheme, { sky: string[]; sparks: string[]; glow: string }> = {
  cny: { sky: ["#110306", "#5c0812", "#b83a12"], sparks: ["#ffd166", "#ffe9a8", "#ff8a3d", "#e6392e"], glow: "rgba(255,179,77,0.24)" },
  christmas: { sky: ["#03110d", "#0f3d2f", "#4d8c72"], sparks: ["#f4fbf7", "#f2d58b", "#a7e8c4"], glow: "rgba(167,232,196,0.2)" },
  halloween: { sky: ["#090314", "#2b1045", "#7c2d12"], sparks: ["#ff8c2b", "#c084fc", "#a3e635"], glow: "rgba(192,132,252,0.22)" },
  reunion: { sky: ["#180406", "#8e0b12", "#ff9f45"], sparks: ["#ffd54a", "#e6392e", "#ff8a3d", "#fff0b3"], glow: "rgba(230,57,46,0.24)" },
};

export function createCanvas2DScene(
  canvas: HTMLCanvasElement,
  theme: Canvas2DTheme,
  config: SceneConfig,
): FestiveSceneHandle {
  const { dpr, reduced, entrance } = config;
  const ctx = canvas.getContext("2d");
  const speed = reduced ? 0.45 : 1;
  const palette = PALETTES[theme];
  let w = config.width;
  let h = config.height;
  let ratio = dpr;
  let t = 0;
  let pointerX = 0;
  let pointerY = 0;
  const sparks: Spark[] = [];
  const flash = { value: 0 };
  let nextBurst = 0.9;

  const applySize = (nextW: number, nextH: number, nextDpr: number) => {
    w = Math.max(1, nextW);
    h = Math.max(1, nextH);
    ratio = nextDpr;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  };
  applySize(w, h, ratio);

  const burst = (x: number, y: number, count = 60) => {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.8 + Math.random() * 3.8) * (Math.min(w, h) / 700 + 0.55);
      const life = 0.8 + Math.random() * 1.1;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * mag * 60,
        vy: Math.sin(angle) * mag * 60,
        life,
        max: life,
        color: palette.sparks[Math.floor(Math.random() * palette.sparks.length)],
        size: 1.4 + Math.random() * 2.8,
      });
    }
    if (sparks.length > 500) sparks.splice(0, sparks.length - 500);
    flash.value = 1;
  };

  const star = (cx: number, cy: number, outer: number, inner: number, color: string, rotation = -Math.PI / 2) => {
    if (!ctx) return;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? outer : inner;
      const a = rotation + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  const drawBackground = () => {
    if (!ctx) return;
    const grad = ctx.createLinearGradient(0, 0, w * 0.35, h);
    grad.addColorStop(0, palette.sky[0]);
    grad.addColorStop(0.55, palette.sky[1]);
    grad.addColorStop(1, palette.sky[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const orb = ctx.createRadialGradient(w * 0.74, h * 0.28, 0, w * 0.74, h * 0.28, Math.max(w, h) * 0.42);
    orb.addColorStop(0, palette.glow);
    orb.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = orb;
    ctx.fillRect(0, 0, w, h);
  };

  const drawLantern = (x: number, y: number, scale: number, phase: number) => {
    if (!ctx) return;
    const sway = Math.sin(t * 1.25 + phase) * 0.09;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);
    const glow = ctx.createRadialGradient(0, 12 * scale, 2, 0, 12 * scale, 34 * scale);
    glow.addColorStop(0, "rgba(255,179,77,0.42)");
    glow.addColorStop(1, "rgba(255,179,77,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-35 * scale, -22 * scale, 70 * scale, 70 * scale);
    ctx.strokeStyle = "rgba(255,209,102,0.7)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -14 * scale);
    ctx.lineTo(0, 0);
    ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-7 * scale, -2 * scale, 14 * scale, 4 * scale);
    ctx.fillStyle = `rgba(220,32,44,${0.88 + Math.sin(t * 2.5 + phase) * 0.1})`;
    ctx.beginPath();
    ctx.ellipse(0, 14 * scale, 15 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-7 * scale, 30 * scale, 14 * scale, 4 * scale);
    ctx.strokeStyle = "#ffd166";
    ctx.beginPath();
    ctx.moveTo(0, 34 * scale);
    ctx.lineTo(Math.sin(t * 2 + phase) * 5 * scale, 52 * scale);
    ctx.stroke();
    ctx.restore();
  };

  const drawCny = () => {
    if (!ctx) return;
    // Water disc + ripples.
    const cy = h * 0.84;
    ctx.strokeStyle = "rgba(255,209,102,0.3)";
    for (let i = 0; i < 5; i += 1) {
      const pulse = (Math.sin(t * 0.9 + i * 1.2) + 1) * 0.5;
      ctx.beginPath();
      ctx.ellipse(w * 0.62, cy, (w * 0.07 + i * w * 0.045) * (0.9 + pulse * 0.14), 18 + i * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Paifang silhouette with gold shimmer.
    ctx.fillStyle = "rgba(130,14,24,0.72)";
    ctx.fillRect(w * 0.46, h * 0.44, w * 0.012, h * 0.36);
    ctx.fillRect(w * 0.78, h * 0.44, w * 0.012, h * 0.36);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(w * 0.44, h * 0.42, w * 0.36, 7);
    ctx.fillRect(w * 0.47, h * 0.36, w * 0.3, 6);
    // Catenary lantern string.
    ctx.strokeStyle = "rgba(255,209,102,0.65)";
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
      const u = i / 40;
      const x = u * w;
      const y = h * 0.16 + Math.sin(u * Math.PI) * h * 0.08;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const u = (i + 0.5) / 6;
      drawLantern(u * w, h * 0.16 + Math.sin(u * Math.PI) * h * 0.08, Math.min(1.25, w / 1100 + 0.55), i * 0.9);
    }
    // Rising gold dust & envelopes.
    for (let i = 0; i < 34; i += 1) {
      const x = ((i * 97 + t * 12) % (w + 40)) - 20;
      const y = (h - ((t * (24 + (i % 5) * 8) + i * 53) % (h + 40)));
      ctx.fillStyle = i % 4 === 0 ? "rgba(230,57,46,0.8)" : "rgba(255,233,168,0.85)";
      ctx.fillRect(x + pointerX * 10, y, i % 4 === 0 ? 7 : 2.5, i % 4 === 0 ? 9 : 2.5);
    }
  };

  const drawChristmas = () => {
    if (!ctx) return;
    // Snow hills.
    ctx.fillStyle = "rgba(220,239,230,0.9)";
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.quadraticCurveTo(w * 0.3, h * 0.76, w * 0.62, h * 0.84);
    ctx.quadraticCurveTo(w * 0.84, h * 0.9, w, h * 0.78);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    // Tree with twinkling lights.
    const tx = w * 0.62;
    const base = h * 0.84;
    const s = Math.min(w, h) / 780;
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(tx - 8 * s, base - 30 * s, 16 * s, 30 * s);
    for (let tier = 0; tier < 4; tier += 1) {
      const yTop = base - (110 + tier * 62) * s;
      const half = (96 - tier * 19) * s;
      ctx.fillStyle = ["#0f4a36", "#145940", "#19664a", "#1d7353"][tier];
      ctx.beginPath();
      ctx.moveTo(tx, yTop);
      ctx.lineTo(tx - half, yTop + 82 * s);
      ctx.lineTo(tx + half, yTop + 82 * s);
      ctx.closePath();
      ctx.fill();
      for (let j = 0; j < 8; j += 1) {
        const lx = tx + Math.sin(j * 2.1 + tier) * half * 0.75;
        const ly = yTop + (28 + (j % 3) * 18) * s;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + j + tier));
        ctx.fillStyle = j % 3 === 0 ? `rgba(242,213,139,${tw})` : j % 3 === 1 ? `rgba(244,251,247,${tw})` : `rgba(198,61,61,${tw})`;
        ctx.beginPath();
        ctx.arc(lx, ly, 2.8 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    star(tx, base - 355 * s, 16 * s, 7 * s, "#f2d58b", -Math.PI / 2 + t * 0.35);
    // Snowman with wobble.
    const mx = w * 0.3;
    const wob = Math.sin(t * 1.1) * 0.05;
    ctx.save();
    ctx.translate(mx, base);
    ctx.rotate(wob);
    ctx.fillStyle = "#f4fbf7";
    for (const [dy, r] of [[-20, 34], [-72, 25], [-112, 18]]) {
      ctx.beginPath();
      ctx.arc(0, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#c63d3d";
    ctx.fillRect(-22 * s, -90 * s, 44 * s, 8 * s);
    ctx.fillStyle = "#101b18";
    ctx.fillRect(-15 * s, -138 * s, 30 * s, 18 * s);
    ctx.fillStyle = "#ff7b29";
    ctx.beginPath();
    ctx.moveTo(0, -112 * s);
    ctx.lineTo(22 * s, -108 * s);
    ctx.lineTo(0, -104 * s);
    ctx.fill();
    ctx.restore();
    // Continuous layered snowfall.
    for (let i = 0; i < 110; i += 1) {
      const depth = (i % 5) / 5 + 0.4;
      const x = ((i * 73 + Math.sin(t * 0.8 + i) * 28 + pointerX * 18 * depth) % (w + 20));
      const y = ((t * (28 + depth * 55) + i * 41) % (h + 20)) - 10;
      ctx.fillStyle = `rgba(244,251,247,${0.35 + depth * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + depth * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawHalloween = () => {
    if (!ctx) return;
    // Glowing moon + halo.
    const mx = w * 0.74;
    const my = h * 0.24;
    const halo = ctx.createRadialGradient(mx, my, 10, mx, my, Math.min(w, h) * 0.26);
    halo.addColorStop(0, "rgba(245,230,200,0.45)");
    halo.addColorStop(1, "rgba(192,132,252,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, Math.min(w, h) * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f5e6c8";
    ctx.beginPath();
    ctx.arc(mx, my, Math.min(w, h) * 0.085, 0, Math.PI * 2);
    ctx.fill();
    // Ground + gravestones.
    ctx.fillStyle = "rgba(20,10,32,0.9)";
    ctx.fillRect(0, h * 0.84, w, h * 0.16);
    ctx.fillStyle = "#4a4059";
    for (let i = 0; i < 7; i += 1) {
      const gx = w * 0.06 + i * w * 0.13;
      ctx.fillRect(gx, h * 0.76 + (i % 2) * 12, 24, 60);
    }
    // Jack-o'-lanterns with flickering carved faces.
    for (let i = 0; i < 3; i += 1) {
      const px = w * (0.26 + i * 0.24);
      const py = h * 0.84;
      const r = (34 - i * 4) * Math.min(1.2, w / 1000 + 0.6);
      const flicker = 0.8 + Math.sin(t * 9 + i * 2) * 0.2 + flash.value * 0.3;
      ctx.save();
      ctx.translate(px, py);
      const glow = ctx.createRadialGradient(0, -r, 2, 0, -r, r * 3);
      glow.addColorStop(0, `rgba(255,140,43,${0.35 * flicker})`);
      glow.addColorStop(1, "rgba(255,140,43,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(-r * 3, -r * 4, r * 6, r * 6);
      ctx.fillStyle = "#ff8c2b";
      ctx.beginPath();
      ctx.ellipse(0, -r, r * 1.2, r, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,242,178,${flicker})`;
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 1.1);
      ctx.lineTo(-r * 0.15, -r * 1.1);
      ctx.lineTo(-r * 0.3, -r * 0.7);
      ctx.moveTo(r * 0.15, -r * 1.1);
      ctx.lineTo(r * 0.45, -r * 1.1);
      ctx.lineTo(r * 0.3, -r * 0.7);
      ctx.fill();
      ctx.fillRect(-r * 0.45, -r * 0.48, r * 0.9, r * 0.14);
      ctx.restore();
    }
    // Flapping bats.
    for (let i = 0; i < 14; i += 1) {
      const a = t * (0.35 + (i % 4) * 0.08) + i * 0.7;
      const bx = w * 0.5 + Math.cos(a) * w * (0.16 + (i % 5) * 0.05) + pointerX * 14;
      const by = h * 0.34 + Math.sin(a * 1.3) * h * 0.12 + (i % 4) * 12;
      const flap = Math.sin(t * 9 + i) * 6;
      ctx.strokeStyle = "#12091c";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - flap);
      ctx.quadraticCurveTo(bx - 5, by + 4, bx, by);
      ctx.quadraticCurveTo(bx + 5, by + 4, bx + 11, by - flap);
      ctx.stroke();
    }
    // Drifting fireflies.
    for (let i = 0; i < 40; i += 1) {
      const x = ((i * 91 + Math.sin(t + i) * 18) % w);
      const y = (h * 0.3 + ((i * 47 + t * 12) % (h * 0.6)));
      ctx.fillStyle = i % 2 === 0 ? "rgba(163,230,53,0.7)" : "rgba(255,140,43,0.7)";
      ctx.fillRect(x, y, 2, 2);
    }
  };

  const drawReunion = () => {
    if (!ctx) return;
    // Skyline with lit windows.
    ctx.fillStyle = "rgba(43,11,16,0.85)";
    const heights = [0.14, 0.09, 0.2, 0.12, 0.17, 0.1, 0.22, 0.11];
    for (let i = 0; i < heights.length; i += 1) {
      const bw = w * 0.075;
      const bx = i * bw * 0.95;
      const bh = h * heights[i];
      ctx.fillRect(bx, h * 0.84 - bh, bw, bh);
      ctx.fillStyle = "rgba(255,217,74,0.75)";
      for (let r = 0; r < 4; r += 1) {
        for (let c = 0; c < 3; c += 1) {
          if ((i + r + c) % 3 === 0) continue;
          ctx.fillRect(bx + 8 + c * 14, h * 0.84 - bh + 12 + r * 16, 5, 7);
        }
      }
      ctx.fillStyle = "rgba(43,11,16,0.85)";
    }
    // River with shimmering reflection.
    const river = ctx.createLinearGradient(0, h * 0.84, 0, h);
    river.addColorStop(0, "rgba(120,12,18,0.8)");
    river.addColorStop(1, "rgba(24,4,6,0.95)");
    ctx.fillStyle = river;
    ctx.fillRect(0, h * 0.84, w, h * 0.16);
    for (let i = 0; i < 24; i += 1) {
      const x = ((i * 67 + Math.sin(t * 1.5 + i) * 20) % w);
      const y = h * 0.86 + (i % 5) * h * 0.025;
      ctx.fillStyle = `rgba(255,213,74,${0.25 + Math.sin(t * 2 + i) * 0.15})`;
      ctx.fillRect(x, y, 20 + (i % 4) * 10, 2);
    }
    // Waving red flag with gold star (striped wave).
    const fx = w * 0.56;
    const fy = h * 0.2;
    const fw = w * 0.26;
    const fh = h * 0.17;
    ctx.fillStyle = "#ffd54a";
    ctx.fillRect(fx - 3, fy - 18, 4, fh + 48);
    const cols = 18;
    for (let c = 0; c < cols; c += 1) {
      const u = c / cols;
      const wave = Math.sin(u * 7 - t * 3.4) * 10 * u * (1 + flash.value * 0.6);
      ctx.fillStyle = `rgb(${220 + u * 20}, ${30 + u * 10}, ${35})`;
      ctx.fillRect(fx + u * fw, fy + wave, fw / cols + 1, fh);
    }
    star(fx + fw * 0.5, fy + fh * 0.5 + Math.sin(t * 3.4) * 3, Math.min(fw, fh) * 0.2, Math.min(fw, fh) * 0.085, "#ffd54a");
    // Floating lotus lanterns.
    for (let i = 0; i < 7; i += 1) {
      const lx = w * 0.1 + i * w * 0.12 + Math.sin(t * 0.7 + i) * 14;
      const ly = h * 0.9 + Math.cos(t * 1.2 + i) * 5;
      ctx.fillStyle = "#ffd9c2";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd54a";
      ctx.beginPath();
      ctx.arc(lx, ly - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Confetti ribbons.
    for (let i = 0; i < 30; i += 1) {
      const x = ((i * 83 + Math.sin(t + i) * 22) % w);
      const y = ((t * (20 + (i % 5) * 9) + i * 57) % (h + 20)) - 10;
      ctx.fillStyle = i % 2 === 0 ? "#ffd54a" : "#e6392e";
      ctx.fillRect(x, y, 4, 10);
    }
  };

  const drawSparks = (dt: number) => {
    if (!ctx) return;
    for (let i = sparks.length - 1; i >= 0; i -= 1) {
      const s = sparks[i];
      s.life -= dt * speed;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += 95 * dt * speed;
      s.x += s.vx * dt * speed;
      s.y += s.vy * dt * speed;
      ctx.globalAlpha = Math.max(0, s.life / s.max);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  gsap.fromTo(entrance, { value: 0 }, { value: 1, duration: 1.2, ease: "power2.out" });

  return {
    update(dt, _elapsed, pointer: PointerState) {
      if (!ctx) return;
      t += dt * speed;
      pointerX += (pointer.x - pointerX) * Math.min(1, dt * 2.5);
      pointerY += (pointer.y - pointerY) * Math.min(1, dt * 2.5);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawBackground();
      ctx.save();
      ctx.translate(pointerX * 12, pointerY * 8);
      if (theme === "cny") drawCny();
      else if (theme === "christmas") drawChristmas();
      else if (theme === "halloween") drawHalloween();
      else drawReunion();
      ctx.restore();
      if (flash.value > 0) flash.value = Math.max(0, flash.value - dt * 2.4);
      nextBurst -= dt * speed;
      if (nextBurst <= 0) {
        nextBurst = 1.5 + Math.random() * 1.4;
        burst(w * (0.45 + Math.random() * 0.35), h * (0.22 + Math.random() * 0.22), 34);
      }
      drawSparks(dt);
    },
    burst(nx, ny) {
      burst((nx * 0.5 + 0.5) * w, (0.5 - ny * 0.5) * h, 80);
      gsap.fromTo(flash, { value: 1.4 }, { value: 0, duration: 0.65, ease: "power2.out" });
    },
    resize(nextW, nextH, nextDpr) {
      applySize(nextW, nextH, nextDpr);
    },
    dispose() {
      gsap.killTweensOf(entrance);
      gsap.killTweensOf(flash);
      sparks.length = 0;
    },
  };
}
