/**
 * `<HeroScene>` — dedicated Three.js world for the homepage hero.
 *
 * AI energy/logistics world: a glowing icosahedron core with halo rings, tilted orbiting rings
 * with satellite nodes, a circular 3D energy bar chart, a ring of signal pillars, particle field,
 * ground grid and lights. GSAP ScrollTrigger (`#hero`, when present) scrubs a camera fly-in; the
 * pointer adds subtle parallax. Theme-aware via MutationObserver on `<html class>`; reduced
 * motion shows a static composed frame.
 *
 * Import: `import { HeroScene } from "@/components/three/HeroScene";`
 * Renders a full-size `<ThreeStage>`; place it inside a positioned, `pointer-events-none` wrapper.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { ScrollTrigger, registerGsap } from "@/lib/motion";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupHero: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(4242);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  /* ---------- Lights ---------- */
  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.2);
  keyLight.position.set(4, 6, 6);
  const rimLight = new THREE.PointLight(0x38bdf8, 12, 30);
  rimLight.position.set(-5, -2, 4);
  const coreLight = new THREE.PointLight(0x2dd4bf, 10, 14);
  coreLight.position.set(0, 0.1, 0.8);
  scene.add(ambient, keyLight, rimLight, coreLight);

  /* ---------- Materials ---------- */
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      emissive: 0x2dd4bf,
      emissiveIntensity: 0.85,
      metalness: 0.5,
      roughness: 0.25,
      flatShading: true,
    }),
  );
  const wireMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    }),
  );
  const nodeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xccfbf1,
      emissive: 0x2dd4bf,
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.3,
    }),
  );
  const barMats = [
    track(
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0f766e,
        emissiveIntensity: 0.55,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.5,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.5,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
  ];
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.06,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const gridMat = track(
    new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  );

  /* ---------- World ---------- */
  const world = new THREE.Group();
  scene.add(world);

  // Glowing icosahedron core + wireframe shell + halo rings
  const core = new THREE.Group();
  const coreMesh = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.28, 1)), coreMat);
  const coreWire = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.78, 0)), wireMat);
  core.add(coreMesh, coreWire);

  const haloGeo = track(new THREE.TorusGeometry(2.15, 0.015, 8, 96));
  const haloA = new THREE.Mesh(haloGeo, ringMat);
  haloA.rotation.set(1.15, 0.2, 0);
  const haloB = new THREE.Mesh(haloGeo, ringMat);
  haloB.rotation.set(0.55, -0.4, 0.6);
  haloB.scale.setScalar(1.12);
  core.add(haloA, haloB);
  core.position.set(0, 0.2, 0);
  core.rotation.set(0.25, 0.5, 0);
  world.add(core);

  // Tilted orbit rings with satellite nodes
  const nodeGeo = track(new THREE.SphereGeometry(0.1, 12, 12));
  const orbitGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  const orbitSpecs = [
    { r: 2.75, tiltX: 1.12, tiltZ: 0.22, nodes: 3, speed: 0.4 },
    { r: 3.5, tiltX: 1.4, tiltZ: -0.35, nodes: 4, speed: -0.26 },
    { r: 2.2, tiltX: 0.7, tiltZ: 0.55, nodes: 2, speed: 0.55 },
  ];
  orbitSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 0.9;
    const ringGeo = track(new THREE.TorusGeometry(spec.r, 0.017, 8, 128));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    for (let n = 0; n < spec.nodes; n++) {
      const angle = (n / spec.nodes) * Math.PI * 2 + rng() * 0.6;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.scale.setScalar(0.8 + rng() * 0.9);
      node.position.set(Math.cos(angle) * spec.r, 0, Math.sin(angle) * spec.r);
      spin.add(node);
    }
    tilt.add(spin);
    world.add(tilt);
    orbitGroups.push({ spin, speed: spec.speed });
  });

  // Circular 3D energy bar chart
  const barsGroup = new THREE.Group();
  barsGroup.position.y = -2.4;
  const BAR_COUNT = 24;
  const barGeo = track(new THREE.BoxGeometry(0.22, 1, 0.22));
  barGeo.translate(0, 0.5, 0);
  const bars: THREE.Mesh[] = [];
  const barHeights: number[] = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    const angle = (i / BAR_COUNT) * Math.PI * 2;
    const mesh = new THREE.Mesh(barGeo, barMats[i % barMats.length]);
    mesh.position.set(Math.cos(angle) * 3.8, 0, Math.sin(angle) * 3.8);
    const base = 0.5 + (0.5 + 0.5 * Math.sin(i * 0.72)) * 1.25 + rng() * 0.25;
    mesh.scale.y = base;
    bars.push(mesh);
    barHeights.push(base);
    barsGroup.add(mesh);
  }
  world.add(barsGroup);

  // Ring of tall signal pillars (monolith skyline)
  const pillarGeo = track(new THREE.BoxGeometry(0.28, 1, 0.28));
  pillarGeo.translate(0, 0.5, 0);
  const pillars: Array<{ mesh: THREE.Mesh; base: number; phase: number }> = [];
  const PILLAR_COUNT = 12;
  for (let i = 0; i < PILLAR_COUNT; i++) {
    const angle = (i / PILLAR_COUNT) * Math.PI * 2 + 0.13;
    const r = 5.2 + (i % 2) * 0.9;
    const mesh = new THREE.Mesh(pillarGeo, barMats[i % barMats.length]);
    const base = 1.6 + rng() * 2.6;
    mesh.position.set(Math.cos(angle) * r, -2.6, Math.sin(angle) * r);
    mesh.scale.y = base;
    mesh.rotation.y = -angle;
    pillars.push({ mesh, base, phase: rng() * Math.PI * 2 });
    world.add(mesh);
  }

  // Particle field
  const PARTICLE_COUNT = 480;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const radius = 2.4 + rng() * 6.6;
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    particlePositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    particlePositions[i * 3 + 1] = radius * Math.cos(phi) * 0.75;
    particlePositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  // Ground grid
  const gridPositions: number[] = [];
  const GRID_HALF = 10;
  const GRID_STEP = 1.25;
  for (let v = -GRID_HALF; v <= GRID_HALF + 0.001; v += GRID_STEP) {
    gridPositions.push(-GRID_HALF, 0, v, GRID_HALF, 0, v);
    gridPositions.push(v, 0, -GRID_HALF, v, 0, GRID_HALF);
  }
  const gridGeo = track(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.position.y = -2.45;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.98;
    keyLight.intensity = dark ? 2.4 : 2.1;
    rimLight.intensity = dark ? 16 : 8;
    coreLight.intensity = dark ? 14 : 8;

    coreMat.color.setHex(dark ? 0x0f766e : 0x5eead4);
    coreMat.emissive.setHex(dark ? 0x2dd4bf : 0x0d9488);
    coreMat.emissiveIntensity = dark ? 0.9 : 0.35;
    coreMat.metalness = dark ? 0.5 : 0.25;
    coreMat.roughness = dark ? 0.25 : 0.35;

    wireMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    wireMat.opacity = dark ? 0.42 : 0.34;
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    ringMat.opacity = dark ? 0.6 : 0.46;

    nodeMat.color.setHex(dark ? 0xccfbf1 : 0x0f766e);
    nodeMat.emissive.setHex(dark ? 0x2dd4bf : 0x14b8a6);
    nodeMat.emissiveIntensity = dark ? 1.1 : 0.5;

    const barColors: Array<[number, number]> = dark
      ? [
          [0x14b8a6, 0x0f766e],
          [0x10b981, 0x047857],
          [0x38bdf8, 0x0369a1],
        ]
      : [
          [0x14b8a6, 0x0f766e],
          [0x059669, 0x065f46],
          [0x0ea5e9, 0x075985],
        ];
    barMats.forEach((m, i) => {
      m.color.setHex(barColors[i][0]);
      m.emissive.setHex(barColors[i][1]);
      m.emissiveIntensity = dark ? 0.55 : 0.22;
    });

    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.68 : 0.48;
    gridMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    gridMat.opacity = dark ? 0.24 : 0.16;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  /* ---------- Camera flight: GSAP ScrollTrigger owns progress ---------- */
  let scrollProgress = 0;
  let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
  if (!reducedMotion) {
    registerGsap();
    const triggerEl = document.querySelector("#hero");
    if (triggerEl) {
      scrollTrigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          scrollProgress = self.progress;
        },
      });
    }
  }

  /* ---------- Pointer parallax ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  const camTarget = new THREE.Vector3(0, 0.35, 9.8);
  const lookTarget = new THREE.Vector3(0, 0, 0);
  const currentLook = new THREE.Vector3(0, 0, 0);

  const update = (time: number, delta: number) => {
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    // Camera flight: scroll scrubs the camera closer while pointer adds parallax.
    camTarget.set(
      smooth.x * 0.95,
      0.35 - smooth.y * 0.55 - scrollProgress * 1.1,
      9.9 - scrollProgress * 2.8,
    );
    lookTarget.set(0, -scrollProgress * 0.5, 0);
    const flight = 1 - Math.exp(-delta * 4);
    camera.position.lerp(camTarget, flight);
    currentLook.lerp(lookTarget, flight);
    camera.lookAt(currentLook);

    core.rotation.y = time * 0.35;
    core.rotation.x = Math.sin(time * 0.4) * 0.12;
    coreWire.rotation.y = -time * 0.24;
    coreWire.rotation.x = time * 0.16;

    orbitGroups.forEach((orbit) => {
      orbit.spin.rotation.y += orbit.speed * delta;
    });

    barsGroup.rotation.y = time * 0.1 + scrollProgress * 0.9;
    for (let i = 0; i < bars.length; i++) {
      bars[i].scale.y = barHeights[i] * (0.82 + 0.18 * Math.sin(time * 1.15 + i * 0.45));
    }
    for (let i = 0; i < pillars.length; i++) {
      const p = pillars[i];
      p.mesh.scale.y = p.base * (0.86 + 0.14 * Math.sin(time * 0.7 + p.phase));
    }

    particles.rotation.y = time * 0.035;
    particles.rotation.x = Math.sin(time * 0.1) * 0.08;

    world.rotation.y = smooth.x * 0.1 + scrollProgress * 0.55 + Math.sin(time * 0.12) * 0.06;
    world.rotation.x = smooth.y * 0.06 + scrollProgress * 0.12;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    if (aspect > 1.15) {
      world.position.x = 2.3;
      world.scale.setScalar(Math.min(1.05, aspect * 0.72));
    } else {
      world.position.x = 0;
      world.scale.setScalar(Math.min(0.75, Math.max(0.6, aspect * 1.0)));
    }
  };

  // Static composed frame (also the reduced-motion view)
  camera.position.set(0, 0.35, 9.8);
  camera.lookAt(0, 0, 0);
  world.rotation.set(0.04, 0.25, 0);

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      scrollTrigger?.kill();
      stopTheme();
      disposables.forEach((d) => d.dispose());
    },
  };
};

export function HeroScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupHero} className={`h-full w-full ${className}`} />;
}
