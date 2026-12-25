/**
 * `<HeroScene>` — dedicated Three.js canvas for the homepage hero.
 *
 * AI energy/logistics world: glowing icosahedron core, tilted orbiting rings with satellite
 * nodes, a circular 3D energy bar chart, particle field, ground grid and lights. GSAP
 * ScrollTrigger (`#hero`) scrubs a camera fly-in; the pointer adds subtle parallax. Theme-aware
 * via MutationObserver on `<html class>`; reduced motion shows a static composed frame.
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
  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.2);
  keyLight.position.set(4, 6, 6);
  const rimLight = new THREE.PointLight(0x38bdf8, 12, 30);
  rimLight.position.set(-5, -2, 4);
  const coreLight = new THREE.PointLight(0x2dd4bf, 10, 12);
  coreLight.position.set(0, 0.1, 0.5);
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
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.55,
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
      size: 0.055,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const gridMat = track(
    new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  );

  /* ---------- World ---------- */
  const world = new THREE.Group();
  scene.add(world);

  // Glowing icosahedron core + wireframe shell + halo rings
  const core = new THREE.Group();
  const coreMesh = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.12, 1)), coreMat);
  const coreWire = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.52, 0)), wireMat);
  core.add(coreMesh, coreWire);

  const haloGeo = track(new THREE.TorusGeometry(1.85, 0.012, 8, 96));
  const haloA = new THREE.Mesh(haloGeo, ringMat);
  haloA.rotation.set(1.15, 0.2, 0);
  const haloB = new THREE.Mesh(haloGeo, ringMat);
  haloB.rotation.set(0.55, -0.4, 0.6);
  haloB.scale.setScalar(1.1);
  core.add(haloA, haloB);
  core.position.set(0, 0.1, 0);
  core.rotation.set(0.25, 0.5, 0);
  world.add(core);

  // Tilted orbit rings with satellite nodes
  const nodeGeo = track(new THREE.SphereGeometry(0.085, 12, 12));
  const orbitGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  const orbitSpecs = [
    { r: 2.5, tiltX: 1.12, tiltZ: 0.22, nodes: 3, speed: 0.4 },
    { r: 3.15, tiltX: 1.4, tiltZ: -0.35, nodes: 4, speed: -0.26 },
    { r: 2.02, tiltX: 0.7, tiltZ: 0.55, nodes: 2, speed: 0.55 },
  ];
  orbitSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 0.9;
    const ringGeo = track(new THREE.TorusGeometry(spec.r, 0.014, 8, 128));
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
  barsGroup.position.y = -2.25;
  const BAR_COUNT = 22;
  const barGeo = track(new THREE.BoxGeometry(0.2, 1, 0.2));
  barGeo.translate(0, 0.5, 0);
  const bars: THREE.Mesh[] = [];
  const barHeights: number[] = [];
  for (let i = 0; i < BAR_COUNT; i++) {
    const angle = (i / BAR_COUNT) * Math.PI * 2;
    const mesh = new THREE.Mesh(barGeo, barMats[i % barMats.length]);
    mesh.position.set(Math.cos(angle) * 3.4, 0, Math.sin(angle) * 3.4);
    const base = 0.45 + (0.5 + 0.5 * Math.sin(i * 0.72)) * 1.15 + rng() * 0.25;
    mesh.scale.y = base;
    bars.push(mesh);
    barHeights.push(base);
    barsGroup.add(mesh);
  }
  world.add(barsGroup);

  // Particle field
  const PARTICLE_COUNT = 420;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const radius = 2.4 + rng() * 6.2;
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
  const GRID_HALF = 9;
  const GRID_STEP = 1.25;
  for (let v = -GRID_HALF; v <= GRID_HALF + 0.001; v += GRID_STEP) {
    gridPositions.push(-GRID_HALF, 0, v, GRID_HALF, 0, v);
    gridPositions.push(v, 0, -GRID_HALF, v, 0, GRID_HALF);
  }
  const gridGeo = track(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.position.y = -2.3;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.95;
    keyLight.intensity = dark ? 2.4 : 2.1;
    rimLight.intensity = dark ? 16 : 8;
    coreLight.intensity = dark ? 14 : 8;

    coreMat.color.setHex(dark ? 0x0f766e : 0x5eead4);
    coreMat.emissive.setHex(dark ? 0x2dd4bf : 0x0d9488);
    coreMat.emissiveIntensity = dark ? 0.9 : 0.35;
    coreMat.metalness = dark ? 0.5 : 0.25;
    coreMat.roughness = dark ? 0.25 : 0.35;

    wireMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    wireMat.opacity = dark ? 0.35 : 0.3;
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    ringMat.opacity = dark ? 0.55 : 0.42;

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
    particleMat.opacity = dark ? 0.6 : 0.42;
    gridMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    gridMat.opacity = dark ? 0.2 : 0.14;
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
    scrollTrigger = ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "bottom top",
      scrub: 1,
      onUpdate: (self) => {
        scrollProgress = self.progress;
      },
    });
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

  /* ---------- Static composed frame (also the reduced-motion view) ---------- */
  camera.position.set(0, 0.35, 9.4);
  camera.lookAt(0, 0, 0);
  world.rotation.set(0.04, 0.25, 0);

  const camTarget = new THREE.Vector3(0, 0.35, 9.4);
  const lookTarget = new THREE.Vector3(0, 0, 0);
  const currentLook = new THREE.Vector3(0, 0, 0);

  const update = (time: number, delta: number) => {
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    // Camera flight: scroll scrubs the camera closer while pointer adds parallax.
    camTarget.set(
      smooth.x * 0.85,
      0.35 - smooth.y * 0.5 - scrollProgress * 1.1,
      9.4 - scrollProgress * 2.6,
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

    particles.rotation.y = time * 0.035;
    particles.rotation.x = Math.sin(time * 0.1) * 0.08;

    world.rotation.y = smooth.x * 0.1 + scrollProgress * 0.55 + Math.sin(time * 0.12) * 0.06;
    world.rotation.x = smooth.y * 0.06 + scrollProgress * 0.12;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    if (aspect > 1.15) {
      world.position.x = 2.1;
      world.scale.setScalar(1);
    } else {
      world.position.x = 0;
      world.scale.setScalar(Math.min(1, Math.max(0.66, aspect * 1.15)));
    }
  };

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
