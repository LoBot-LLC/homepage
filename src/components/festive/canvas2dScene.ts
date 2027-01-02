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
    const c = ctx;
    const gx = w * 0.5;
    // Full moon with craters, and paifang gate with upside-down 福 and couplets.
    c.fillStyle = "rgba(255,233,168,0.9)";
    c.beginPath();
    c.arc(w * 0.78, h * 0.2, Math.min(w, h) * 0.07, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(200,140,60,0.35)";
    c.beginPath();
    c.arc(w * 0.76, h * 0.22, Math.min(w, h) * 0.014, 0, Math.PI * 2);
    c.arc(w * 0.8, h * 0.18, Math.min(w, h) * 0.01, 0, Math.PI * 2);
    c.fill();

    const gateY = h * 0.66;
    const gateW = Math.min(w * 0.46, 520);
    c.fillStyle = "#b5121d";
    c.fillRect(gx - gateW / 2, gateY - gateW * 0.5, 14, gateW * 0.62);
    c.fillRect(gx + gateW / 2 - 14, gateY - gateW * 0.5, 14, gateW * 0.62);
    for (const tier of [0, 1]) {
      const yy = gateY - gateW * 0.5 - tier * 26;
      c.fillStyle = "#ffd166";
      c.beginPath();
      c.moveTo(gx - gateW * 0.62, yy + 10);
      c.quadraticCurveTo(gx, yy - 28 - tier * 4, gx + gateW * 0.62, yy + 10);
      c.lineTo(gx + gateW * 0.62, yy + 18);
      c.quadraticCurveTo(gx, yy - 16 - tier * 4, gx - gateW * 0.62, yy + 18);
      c.closePath();
      c.fill();
    }
    // Upside-down 福 diamond, swaying slightly.
    c.save();
    c.translate(gx, gateY - gateW * 0.24);
    c.rotate(Math.PI / 4 + Math.sin(t * 1.4) * 0.05);
    c.fillStyle = "#ffd166";
    c.fillRect(-26, -26, 52, 52);
    c.rotate(Math.PI);
    c.fillStyle = "#7a0a14";
    c.font = "bold 34px serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("福", 0, 0);
    c.restore();
    // Vertical spring couplets (chūnlián).
    for (const side of [-1, 1]) {
      c.fillStyle = "#9e101b";
      c.fillRect(gx + side * gateW * 0.33 - 9, gateY - gateW * 0.3, 18, gateW * 0.45);
      c.strokeStyle = "#ffd97a";
      c.strokeRect(gx + side * gateW * 0.33 - 9, gateY - gateW * 0.3, 18, gateW * 0.45);
    }
    // Ground and lacquer pond reflections.
    c.fillStyle = "#2b0509";
    c.fillRect(0, gateY + gateW * 0.12, w, h);
    c.strokeStyle = "rgba(255,209,102,0.35)";
    c.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const rr = ((t * 30 + i * 40) % 160) + 10;
      c.beginPath();
      c.ellipse(gx, gateY + gateW * 0.3, rr * 1.8, rr * 0.25, 0, 0, Math.PI * 2);
      c.stroke();
    }

    // Ribbed lanterns on two catenary strings, swaying.
    for (let i = 0; i < 9; i += 1) {
      const lx = (i / 8) * w;
      const sag = Math.sin((i / 8) * Math.PI) * h * 0.08;
      const ly = h * 0.12 + sag;
      drawLantern(lx, ly + h * 0.04, Math.min(w, h) / 620, i * 0.8);
    }
    // Dragon dance: articulated serpent weaving across the canvas after a pearl.
    const pearlA = t * 0.55;
    const px = gx + Math.cos(pearlA) * w * 0.33;
    const py = h * 0.3 + Math.sin(pearlA * 2) * h * 0.06;
    c.fillStyle = "#fff6d8";
    c.shadowColor = "#ffd166";
    c.shadowBlur = 18;
    c.beginPath();
    c.arc(px, py, Math.min(w, h) * 0.018, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    for (let i = 0; i < 20; i += 1) {
      const a = pearlA - i * 0.14;
      const x = gx + Math.cos(a) * w * 0.33;
      const y = h * 0.3 + Math.sin(a * 2 - i * 0.42) * h * 0.06;
      const r = Math.min(w, h) * (0.026 - i * 0.0008);
      c.fillStyle = i % 3 === 0 ? "#ffd166" : i % 3 === 1 ? "#d91f2c" : "#ff8a3d";
      c.beginPath();
      c.arc(x, y, Math.max(2, r), 0, Math.PI * 2);
      c.fill();
    }
    // Lion head offering a lettuce-and-envelope bob.
    const lionX = w * 0.16;
    const lionY = h * 0.72 + Math.abs(Math.sin(t * 2.8)) * -10;
    c.fillStyle = "#ffcd5c";
    c.beginPath();
    c.arc(lionX, lionY, Math.min(w, h) * 0.05, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#b5121d";
    c.fillRect(lionX - 28, lionY + 16 + Math.abs(Math.sin(t * 3.6)) * -4, 56, 7);
    c.fillStyle = Math.sin(t * 2.4) > 0.95 ? "#ffcd5c" : "#fff8d6";
    c.fillRect(lionX - 14, lionY - 6, 6, 6);
    c.fillRect(lionX + 8, lionY - 6, 6, 6);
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
    const c = ctx;
    const base = h * 0.78;
    // Full moon with drifting cloud banks.
    c.fillStyle = "#fff1c4";
    c.beginPath();
    c.arc(w * 0.72, h * 0.2, Math.min(w, h) * 0.085, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(60,40,100,0.45)";
    for (let i = 0; i < 3; i += 1) {
      const cx = ((t * (14 + i * 6) + i * 260) % (w + 280)) - 140;
      c.beginPath();
      c.ellipse(cx, h * (0.18 + i * 0.07), 120, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // Gothic manor with flickering windows.
    const mx = w * 0.7;
    c.fillStyle = "#1d1530";
    c.fillRect(mx - 120, base - 120, 240, 120);
    c.fillRect(mx - 170, base - 190, 60, 190);
    c.beginPath();
    c.moveTo(mx - 200, base - 190);
    c.lineTo(mx - 140, base - 270);
    c.lineTo(mx - 80, base - 190);
    c.fill();
    for (let i = 0; i < 6; i += 1) {
      const wx = mx - 90 + (i % 3) * 60;
      const wy = base - 100 + Math.floor(i / 3) * 44;
      const on = 0.55 + Math.sin(t * (2 + i * 0.7) + i * 2.1) * 0.35;
      c.fillStyle = `rgba(255,179,71,${Math.max(0.15, on)})`;
      c.fillRect(wx, wy, 14, 26);
    }
    // Bare trees silhouette.
    c.strokeStyle = "#0d0814";
    c.lineWidth = 4;
    for (const tx of [w * 0.12, w * 0.9]) {
      c.beginPath();
      c.moveTo(tx, base);
      c.lineTo(tx + Math.sin(t * 0.9 + tx) * 3, base - h * 0.32);
      c.stroke();
      for (let b = 0; b < 5; b += 1) {
        c.beginPath();
        c.moveTo(tx, base - b * h * 0.05 - 20);
        c.lineTo(tx + (b % 2 ? 40 : -40), base - b * h * 0.05 - 60);
        c.stroke();
      }
    }
    // Ground with fog.
    c.fillStyle = "#120a1c";
    c.fillRect(0, base, w, h);
    c.fillStyle = "rgba(75,58,114,0.3)";
    c.fillRect(((t * 20) % w) - w / 2, base - 10, w * 2, 26);

    // Jack-o'-lanterns with candle-flicker faces.
    for (const [px, s] of [
      [w * 0.2, 1],
      [w * 0.34, 0.75],
      [w * 0.88, 0.8],
    ] as const) {
      const r = Math.min(w, h) * 0.06 * s;
      const bob = Math.sin(t * 1.3 + px) * 3;
      c.fillStyle = "#ff7a1a";
      c.shadowColor = "#ff5a00";
      c.shadowBlur = 20 + Math.sin(t * 9 + px) * 6;
      c.beginPath();
      c.ellipse(px, base - r * 0.6 + bob, r * 1.15, r * 0.9, 0, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
      c.fillStyle = "#ffe08a";
      c.fillRect(px - r * 0.5, base - r * 0.8 + bob, r * 0.35, r * 0.3);
      c.fillRect(px + r * 0.15, base - r * 0.8 + bob, r * 0.35, r * 0.3);
      c.fillRect(px - r * 0.35, base - r * 0.3 + bob, r * 0.7, r * 0.18);
    }

    // Bubbling cauldron with lime steam.
    const cx = w * 0.46;
    c.fillStyle = "#0c0c0e";
    c.beginPath();
    c.arc(cx, base - 26, Math.min(w, h) * 0.05, Math.PI, 0);
    c.fill();
    c.fillStyle = "rgba(157,255,74,0.9)";
    c.beginPath();
    c.ellipse(cx, base - 52, Math.min(w, h) * 0.05, 5, 0, 0, Math.PI * 2);
    c.fill();
    for (let i = 0; i < 4; i += 1) {
      const sy = base - 60 - ((t * 60 + i * 30) % 140);
      c.fillStyle = `rgba(157,255,74,${0.18 - (base - sy) / 1000})`;
      c.beginPath();
      c.arc(cx + Math.sin(t * 2 + i) * 10, sy, 14 + i * 3, 0, Math.PI * 2);
      c.fill();
    }

    // Witch on broomstick circling the moon.
    const orbit = t * 0.42;
    const wx = w * 0.72 + Math.cos(orbit) * w * 0.18;
    const wy = h * 0.2 + Math.sin(orbit * 2) * h * 0.08;
    c.save();
    c.translate(wx, wy);
    c.rotate(Math.sin(orbit) * 0.15);
    c.strokeStyle = "#6b4a2a";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-26, 12);
    c.lineTo(22, -4);
    c.stroke();
    c.fillStyle = "#d9a441";
    c.beginPath();
    c.moveTo(-26, 12);
    c.lineTo(-40, 18);
    c.lineTo(-30, 6);
    c.fill();
    c.fillStyle = "#1c0f2e";
    c.beginPath();
    c.moveTo(-8, -20);
    c.lineTo(4, 10);
    c.lineTo(-12, 10);
    c.fill();
    c.fillStyle = "#0c0612";
    c.beginPath();
    c.moveTo(-18, -12);
    c.lineTo(0, -16);
    c.lineTo(-4, -44);
    c.fill();
    c.restore();

    // Black cat on the fence with glowing eyes and swishing tail.
    const catX = w * 0.9 - 40;
    const catY = base - 2;
    c.fillStyle = "#050308";
    c.beginPath();
    c.ellipse(catX, catY - 14, 16, 10, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(catX + 14, catY - 26, 9, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#050308";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(catX - 14, catY - 14);
    c.quadraticCurveTo(catX - 30, catY - 30 + Math.sin(t * 2.2) * 8, catX - 34, catY - 8);
    c.stroke();
    c.fillStyle = Math.sin(t * 3) > -0.3 ? "#9dff4a" : "#4a7a22";
    c.fillRect(catX + 17, catY - 29, 3, 3);
    c.fillRect(catX + 21, catY - 29, 3, 3);

    // Spider on silk, swaying up and down.
    const spY = h * 0.3 + Math.sin(t * 0.7) * h * 0.06;
    const spX = w * 0.25;
    c.strokeStyle = "rgba(232,226,255,0.55)";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(spX, 0);
    c.lineTo(spX, spY);
    c.stroke();
    c.fillStyle = "#0b0710";
    c.beginPath();
    c.arc(spX, spY + 8, 7, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#140c1c";
    for (let i = 0; i < 4; i += 1) {
      const sw = Math.sin(t * 6 + i) * 3;
      c.beginPath();
      c.moveTo(spX, spY + 8);
      c.lineTo(spX - 14 - i * 2, spY + 4 + sw + i * 5);
      c.moveTo(spX, spY + 8);
      c.lineTo(spX + 14 + i * 2, spY + 4 - sw + i * 5);
      c.stroke();
    }

    // Bat flock wheeling around the moon.
    c.fillStyle = "#090509";
    for (let i = 0; i < 18; i += 1) {
      const a = i * 0.7 + t * (0.45 + (i % 3) * 0.1);
      const bx = w * 0.72 + Math.cos(a) * (w * 0.14 + (i % 4) * 16);
      const by = h * 0.22 + Math.sin(a * 1.3) * h * 0.1 + (i % 5) * 8;
      const flap = 0.4 + Math.abs(Math.sin(t * 14 + i)) * 0.7;
      c.beginPath();
      c.moveTo(bx, by);
      c.quadraticCurveTo(bx - 10, by - 12 * flap, bx - 18, by + 2);
      c.quadraticCurveTo(bx - 8, by - 2, bx, by + 2);
      c.quadraticCurveTo(bx + 8, by - 2, bx + 18, by + 2);
      c.quadraticCurveTo(bx + 10, by - 12 * flap, bx, by);
      c.fill();
    }

    // Will-o'-the-wisps.
    for (let i = 0; i < 4; i += 1) {
      const a = t * 0.5 + i * 1.6;
      const x = w * (0.3 + i * 0.12) + Math.cos(a) * 30;
      const y = base - 60 + Math.sin(a * 1.3) * 26;
      c.fillStyle = "rgba(157,255,138,0.75)";
      c.shadowColor = "#9dff8a";
      c.shadowBlur = 14;
      c.beginPath();
      c.arc(x, y, 4, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    }
  };

  const drawReunion = () => {
    if (!ctx) return;
    const c = ctx;
    const horizon = h * 0.62;
    // Sweeping searchlight beams from the boulevard.
    for (let i = 0; i < 3; i += 1) {
      const a = Math.sin(t * 0.45 + i * 1.3) * 0.75;
      const ox = w * (0.2 + i * 0.3);
      c.save();
      c.globalAlpha = 0.12;
      c.fillStyle = "#fff1c8";
      c.beginPath();
      c.moveTo(ox, horizon);
      c.lineTo(ox + Math.sin(a) * h * 0.9 - w * 0.08, horizon - h * 0.95);
      c.lineTo(ox + Math.sin(a) * h * 0.9 + w * 0.08, horizon - h * 0.95);
      c.closePath();
      c.fill();
      c.restore();
    }
    // Reunification Palace: modernist slabs, columns, stone flower wall, flagpole.
    const px = w * 0.5;
    const pw = Math.min(w * 0.46, 480);
    c.fillStyle = "#d9d4c8";
    c.fillRect(px - pw / 2, horizon - pw * 0.22, pw, pw * 0.22);
    c.fillStyle = "#cbc5b6";
    c.fillRect(px - pw * 0.42, horizon - pw * 0.42, pw * 0.84, pw * 0.2);
    c.fillStyle = "#bdb6a6";
    for (let r = 0; r < 3; r += 1) {
      for (let k = 0; k < 9; k += 1) {
        c.beginPath();
        c.arc(px - pw * 0.38 + k * pw * 0.095, horizon - pw * 0.15 + r * pw * 0.05, pw * 0.028, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.fillStyle = "#c9c2b2";
    for (let k = 0; k < 6; k += 1) {
      c.fillRect(px - pw * 0.4 + k * pw * 0.16, horizon - pw * 0.05, pw * 0.03, pw * 0.2);
    }
    // Flagpole on the terrace.
    c.strokeStyle = "#d8d8d8";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px - pw * 0.2, horizon - pw * 0.42);
    c.lineTo(px - pw * 0.2, horizon - pw * 0.95);
    c.stroke();

    // Red national flag with yellow star waving from the palace and along the boulevard.
    const flagW = pw * 0.36;
    const flagX = px - pw * 0.2;
    const flagY = horizon - pw * 0.95;
    c.fillStyle = "#da251d";
    c.beginPath();
    c.moveTo(flagX, flagY);
    for (let i = 0; i <= 12; i += 1) {
      const u = i / 12;
      c.lineTo(flagX + u * flagW, flagY + Math.sin(u * 6 - t * 4) * 4 * u);
    }
    for (let i = 12; i >= 0; i -= 1) {
      const u = i / 12;
      c.lineTo(flagX + u * flagW, flagY + 26 + Math.sin(u * 6 - t * 4) * 4 * u);
    }
    c.closePath();
    c.fill();
    star(flagX + flagW * 0.5, flagY + 13, 9, 4, "#ffcd00");

    // Boulevard of red flags with garland line.
    for (let i = 0; i < 12; i += 1) {
      const bx = (i / 11) * w;
      const by = h * 0.58 + Math.sin(i) * 4;
      c.strokeStyle = "rgba(255,205,0,0.6)";
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(bx, by - 42);
      c.lineTo(bx, by + 12);
      c.stroke();
      c.fillStyle = "#da251d";
      c.beginPath();
      c.moveTo(bx, by - 40);
      c.lineTo(bx + 30, by - 40 + Math.sin(t * 4 + i) * 3);
      c.lineTo(bx + 30, by - 12 + Math.sin(t * 4 + i) * 3);
      c.lineTo(bx, by - 12);
      c.fill();
      star(bx + 15, by - 26, 6, 2.6, "#ffcd00", -Math.PI / 2 + Math.sin(t * 2 + i) * 0.1);
    }

    // Saigon River with shimmering gold reflections and lotus lanterns.
    c.fillStyle = "#0b2a3a";
    c.fillRect(0, horizon, w, h - horizon);
    c.fillStyle = "rgba(255,205,0,0.35)";
    for (let i = 0; i < 16; i += 1) {
      const sx = ((i * 97 + t * 30 * (1 + (i % 3) * 0.2)) % (w + 120)) - 60;
      const sy = horizon + 6 + (i % 5) * ((h - horizon) / 6);
      c.fillRect(sx, sy, 20 + (i % 4) * 14, 2);
    }
    for (let i = 0; i < 5; i += 1) {
      const lx = ((i * 211 + t * 16) % (w + 60)) - 30;
      const ly = horizon + 30 + (i % 3) * 22 + Math.sin(t * 1.1 + i) * 3;
      c.fillStyle = "#ffb7c5";
      c.beginPath();
      c.ellipse(lx, ly, 8, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,179,107,0.7)";
      c.shadowColor = "#ffb36b";
      c.shadowBlur = 14;
      c.beginPath();
      c.arc(lx, ly - 2, 3 + Math.sin(t * 9 + i * 1.7) * 0.8, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    }

    // Drone formation morphing star <-> flag.
    const dronePhase = (Math.sin(t * 0.52) + 1) / 2;
    const droneR = Math.min(w, h) * 0.05;
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      const starR = droneR * (i % 2 ? 0.55 : 1.0);
      const x = w * 0.5 + Math.cos(a) * starR * (1 - dronePhase) + Math.cos(a) * droneR * 0.25 * dronePhase;
      const y = h * 0.18 + Math.sin(a) * starR * (1 - dronePhase) + Math.sin(a) * droneR * 0.15 * dronePhase;
      c.fillStyle = i % 3 ? "#ffcd00" : "#da251d";
      c.beginPath();
      c.arc(x, y, 2, 0, Math.PI * 2);
      c.fill();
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
