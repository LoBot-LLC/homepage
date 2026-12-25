/**
 * `<HorizonScene>` — scroll-scrubbed 3D forecast horizon used as the AI Core section backdrop.
 *
 * An undulating 8x8 field of 3D energy bars, orbiting rings and particles. GSAP ScrollTrigger
 * (`#ai-core`) scrubs the camera from a wide horizon view down toward the bars; pointer adds
 * subtle parallax. Theme-aware and reduced-motion safe (single static frame).
 *
 * Import: `import { HorizonScene } from "@/components/three/HorizonScene";`
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { ScrollTrigger, registerGsap } from "@/lib/motion";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupHorizon: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(8080);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.3);
  keyLight.position.set(5, 8, 6);
  const rimLight = new THREE.PointLight(0x38bdf8, 12, 28);
  rimLight.position.set(-6, 2, -2);
  scene.add(ambient, keyLight, rimLight);

  const barMats = [
    track(
      new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0f766e,
        emissiveIntensity: 0.5,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x047857,
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0369a1,
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.35,
      }),
    ),
  ];
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.05,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const gridMat = track(
    new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- 8x8 bar field ---------- */
  const barsGroup = new THREE.Group();
  barsGroup.position.set(0, -1.9, -1.5);
  const GRID = 8;
  const SPACING = 0.8;
  const barGeo = track(new THREE.BoxGeometry(0.4, 1, 0.4));
  barGeo.translate(0, 0.5, 0);
  const bars: THREE.Mesh[] = [];
  const barBase: number[] = [];
  const barPhase: number[] = [];
  for (let ix = 0; ix < GRID; ix++) {
    for (let iz = 0; iz < GRID; iz++) {
      const x = (ix - (GRID - 1) / 2) * SPACING;
      const z = (iz - (GRID - 1) / 2) * SPACING;
      const centerBias = 1 - Math.min(1, Math.hypot(x, z) / 4.2);
      const wave = 0.5 + 0.5 * Math.sin(ix * 0.9 + iz * 0.55);
      const height = 0.34 + centerBias * 1.85 + wave * 0.75 + rng() * 0.2;
      const mesh = new THREE.Mesh(barGeo, barMats[(ix + iz) % barMats.length]);
      mesh.position.set(x, 0, z);
      mesh.scale.y = height;
      bars.push(mesh);
      barBase.push(height);
      barPhase.push(ix * 0.5 + iz * 0.7);
      barsGroup.add(mesh);
    }
  }
  world.add(barsGroup);

  // Glowing central beacon beam above the bar field
  const beaconMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  const beacon = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.12, 5.5, 10, 1, true)), beaconMat);
  beacon.position.set(0, 3.2, -1.5);
  world.add(beacon);
  const beaconHalo = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.15, 0.02, 6, 96)),
    beaconMat,
  );
  beaconHalo.position.set(0, 2.2, -1.5);
  beaconHalo.rotation.x = Math.PI / 2;
  world.add(beaconHalo);

  /* ---------- Orbit rings ---------- */
  const orbitGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  const ringSpecs = [
    { r: 3.4, tiltX: 1.05, tiltZ: 0.2, speed: 0.22 },
    { r: 4.3, tiltX: 1.32, tiltZ: -0.3, speed: -0.16 },
  ];
  ringSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    tilt.position.y = 0.4;
    const spin = new THREE.Group();
    spin.rotation.y = idx * 1.1;
    const geo = track(new THREE.TorusGeometry(spec.r, 0.015, 8, 128));
    const ring = new THREE.Mesh(geo, ringMat);
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    tilt.add(spin);
    world.add(tilt);
    orbitGroups.push({ spin, speed: spec.speed });
  });

  /* ---------- Particles ---------- */
  const PARTICLE_COUNT = 260;
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3] = (rng() - 0.5) * 16;
    positions[i * 3 + 1] = -1 + rng() * 8;
    positions[i * 3 + 2] = -8 + rng() * 12;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  /* ---------- Ground grid ---------- */
  const gridPositions: number[] = [];
  const HALF = 9;
  for (let v = -HALF; v <= HALF + 0.001; v += 1) {
    gridPositions.push(-HALF, 0, v, HALF, 0, v);
    gridPositions.push(v, 0, -HALF, v, 0, HALF);
  }
  const gridGeo = track(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.position.y = -1.88;
  grid.position.z = -1.5;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.95;
    keyLight.intensity = dark ? 2.4 : 2.1;
    rimLight.intensity = dark ? 14 : 7;
    barMats[0].color.setHex(0x14b8a6);
    barMats[0].emissive.setHex(0x0f766e);
    barMats[0].emissiveIntensity = dark ? 0.5 : 0.2;
    barMats[1].color.setHex(dark ? 0x10b981 : 0x059669);
    barMats[1].emissive.setHex(0x047857);
    barMats[1].emissiveIntensity = dark ? 0.45 : 0.18;
    barMats[2].color.setHex(dark ? 0x38bdf8 : 0x0ea5e9);
    barMats[2].emissive.setHex(0x0369a1);
    barMats[2].emissiveIntensity = dark ? 0.45 : 0.18;
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    ringMat.opacity = dark ? 0.4 : 0.28;
    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.5 : 0.34;
    gridMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    gridMat.opacity = dark ? 0.16 : 0.1;
    beaconMat.color.setHex(dark ? 0x5eead4 : 0x0f766e);
    beaconMat.opacity = dark ? 0.35 : 0.22;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  /* ---------- Scroll-driven camera (scrubbed by ScrollTrigger on #ai-core) ---------- */
  let scrollProgress = 0;
  let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
  if (!reducedMotion) {
    registerGsap();
    const triggerEl = document.querySelector("#ai-core");
    if (triggerEl) {
      scrollTrigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          scrollProgress = self.progress;
        },
      });
    }
  }

  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  /* ---------- Static frame ---------- */
  camera.position.set(0, 3.2, 9.6);
  camera.lookAt(0, 0.2, -1);

  const camTarget = new THREE.Vector3(0, 3.2, 9.6);
  const lookTarget = new THREE.Vector3(0, 0.2, -1);
  const currentLook = new THREE.Vector3(0, 0.2, -1);

  const update = (time: number, delta: number) => {
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    // Wide horizon view at section entry → low, close orbit near the middle.
    camTarget.set(
      smooth.x * 0.9 + Math.sin(scrollProgress * Math.PI) * 1.4,
      3.9 - scrollProgress * 1.6 - smooth.y * 0.3,
      10.2 - scrollProgress * 3.4,
    );
    lookTarget.set(0, 0.2 - scrollProgress * 0.3, -1.5);
    const flight = 1 - Math.exp(-delta * 4);
    camera.position.lerp(camTarget, flight);
    currentLook.lerp(lookTarget, flight);
    camera.lookAt(currentLook);

    for (let i = 0; i < bars.length; i++) {
      bars[i].scale.y = barBase[i] * (0.78 + 0.22 * Math.sin(time * 0.9 + barPhase[i]));
    }
    barsGroup.rotation.y = Math.sin(time * 0.08) * 0.08 + scrollProgress * 0.5;

    orbitGroups.forEach((orbit) => {
      orbit.spin.rotation.y += orbit.speed * delta;
    });

    beacon.rotation.y = time * 0.4;
    beaconHalo.rotation.z = time * 0.5;

    particles.rotation.y = time * 0.02;
    world.rotation.y = smooth.x * 0.06;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.85 ? 58 : 46;
    camera.updateProjectionMatrix();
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

export function HorizonScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupHorizon} className={`h-full w-full ${className}`} />;
}
