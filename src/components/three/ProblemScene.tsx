/**
 * `<ProblemScene>` — fractured-core 3D world for the homepage "fault line" problem chapter.
 *
 * A shell of rose/amber-lit stone shards orbiting a cracked core, a tilted debris ring, ember
 * particles and a perspective grid floor. ScrollTrigger (`#problem`) scrubs the shard expansion
 * and camera; pointer adds parallax. Theme-aware; reduced motion renders one static frame.
 *
 * Import: `import { ProblemScene } from "@/components/three/ProblemScene";`
 * Props: `{ className?: string }`. Renders a full-size `<ThreeStage>`.
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { ScrollTrigger, registerGsap } from "@/lib/motion";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupProblem: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(1313);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 1.18);
  keyLight.position.set(4, 7, 6);
  const roseLight = new THREE.PointLight(0xfb7185, 14, 26);
  roseLight.position.set(-4.5, 1.5, 3);
  const amberLight = new THREE.PointLight(0xfbbf24, 9, 22);
  amberLight.position.set(4, -2.5, 2);
  scene.add(ambient, keyLight, roseLight, amberLight);

  const shardMats = [
    track(
      new THREE.MeshStandardMaterial({
        color: 0x3b1d2b,
        emissive: 0xbe123c,
        emissiveIntensity: 0.55,
        metalness: 0.35,
        roughness: 0.42,
        flatShading: true,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x3a2a17,
        emissive: 0xb45309,
        emissiveIntensity: 0.45,
        metalness: 0.35,
        roughness: 0.45,
        flatShading: true,
      }),
    ),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x1d3440,
        emissive: 0x0f766e,
        emissiveIntensity: 0.4,
        metalness: 0.5,
        roughness: 0.35,
        flatShading: true,
      }),
    ),
  ];
  const edgeMat = track(
    new THREE.LineBasicMaterial({
      color: 0xfda4af,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0xfda4af,
      size: 0.06,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const gridMat = track(
    new THREE.LineBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    }),
  );

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Fractured shard shell ---------- */
  const coreGroup = new THREE.Group();
  world.add(coreGroup);

  const shardGeos = [
    track(new THREE.IcosahedronGeometry(0.72, 0)),
    track(new THREE.OctahedronGeometry(0.68, 0)),
    track(new THREE.TetrahedronGeometry(0.82, 0)),
    track(new THREE.DodecahedronGeometry(0.55, 0)),
  ];

  type Shard = {
    mesh: THREE.Mesh;
    base: THREE.Vector3;
    baseScale: number;
    speed: number;
    phase: number;
    spin: THREE.Vector3;
  };
  const shards: Shard[] = [];
  const SHARD_COUNT = 18;
  for (let i = 0; i < SHARD_COUNT; i++) {
    const t = i / SHARD_COUNT;
    const theta = t * Math.PI * 5.2 + rng() * 0.5;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / SHARD_COUNT));
    const radius = 1.9 + rng() * 1.15;
    const base = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * radius,
      Math.cos(phi) * radius * 0.9,
      Math.sin(phi) * Math.sin(theta) * radius * 0.85,
    );
    const geo = shardGeos[i % shardGeos.length];
    const mesh = new THREE.Mesh(geo, shardMats[i % 3]);
    const scale = 0.55 + rng() * 0.75;
    mesh.position.copy(base);
    mesh.scale.setScalar(scale);
    mesh.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);

    const edges = new THREE.LineSegments(track(new THREE.EdgesGeometry(geo)), edgeMat);
    edges.scale.setScalar(1.01);
    mesh.add(edges);

    coreGroup.add(mesh);
    shards.push({
      mesh,
      base,
      baseScale: scale,
      speed: 0.25 + rng() * 0.5,
      phase: rng() * Math.PI * 2,
      spin: new THREE.Vector3((rng() - 0.5) * 0.7, (rng() - 0.5) * 0.9, (rng() - 0.5) * 0.6),
    });
  }

  // Cracked inner core: small dark icosahedron with wireframe
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e1318,
      emissive: 0x881337,
      emissiveIntensity: 0.7,
      metalness: 0.4,
      roughness: 0.4,
      flatShading: true,
    }),
  );
  const coreMesh = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.85, 1)), coreMat);
  const coreWireMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfecdd3,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  const coreWire = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.05, 0)), coreWireMat);
  coreGroup.add(coreMesh, coreWire);

  /* ---------- Debris ring ---------- */
  const ringTilt = new THREE.Group();
  ringTilt.rotation.set(1.22, 0, 0.28);
  const ringSpin = new THREE.Group();
  const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.9, 0.02, 6, 140)), ringMat);
  ring.rotation.x = Math.PI / 2;
  ringSpin.add(ring);

  const rubbleGeo = track(new THREE.TetrahedronGeometry(0.16, 0));
  const rubbleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xbe123c,
      emissiveIntensity: 0.5,
      flatShading: true,
      roughness: 0.5,
    }),
  );
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rng() * 0.4;
    const r = 3.55 + rng() * 0.7;
    const piece = new THREE.Mesh(rubbleGeo, rubbleMat);
    piece.position.set(Math.cos(a) * r, (rng() - 0.5) * 0.6, Math.sin(a) * r);
    piece.scale.setScalar(0.5 + rng() * 0.9);
    piece.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    ringSpin.add(piece);
  }
  ringTilt.add(ringSpin);
  ringTilt.position.y = -0.2;
  world.add(ringTilt);

  /* ---------- Ember particles ---------- */
  const COUNT = 320;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 2 + rng() * 7;
    const a = rng() * Math.PI * 2;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = (rng() - 0.5) * 8;
    positions[i * 3 + 2] = Math.sin(a) * r * 0.7 - 1.5;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  /* ---------- Grid floor ---------- */
  const gridPositions: number[] = [];
  const HALF = 9;
  for (let v = -HALF; v <= HALF + 0.001; v += 1.2) {
    gridPositions.push(-HALF, 0, v, HALF, 0, v);
    gridPositions.push(v, 0, -HALF, v, 0, HALF);
  }
  const gridGeo = track(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
  const grid = new THREE.LineSegments(gridGeo, gridMat);
  grid.position.y = -3.6;
  grid.position.z = -1;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.95;
    keyLight.intensity = dark ? 1.3 : 1.1;
    roseLight.intensity = dark ? 15 : 9;
    amberLight.intensity = dark ? 10 : 6;

    shardMats[0].color.setHex(dark ? 0x3b1d2b : 0x7f1d3a);
    shardMats[0].emissive.setHex(dark ? 0xbe123c : 0x9f1239);
    shardMats[0].emissiveIntensity = dark ? 0.55 : 0.25;
    shardMats[1].color.setHex(dark ? 0x3a2a17 : 0x78350f);
    shardMats[1].emissive.setHex(dark ? 0xb45309 : 0x92400e);
    shardMats[1].emissiveIntensity = dark ? 0.45 : 0.22;
    shardMats[2].color.setHex(dark ? 0x1d3440 : 0x155e75);
    shardMats[2].emissive.setHex(dark ? 0x0f766e : 0x0e7490);
    shardMats[2].emissiveIntensity = dark ? 0.4 : 0.2;

    edgeMat.color.setHex(dark ? 0xfda4af : 0xe11d48);
    edgeMat.opacity = dark ? 0.55 : 0.35;
    ringMat.color.setHex(dark ? 0xfb7185 : 0xe11d48);
    ringMat.opacity = dark ? 0.45 : 0.3;
    particleMat.color.setHex(dark ? 0xfecdd3 : 0xe11d48);
    particleMat.opacity = dark ? 0.65 : 0.4;
    gridMat.color.setHex(dark ? 0xfb7185 : 0x9f1239);
    gridMat.opacity = dark ? 0.16 : 0.12;
    coreMat.emissiveIntensity = dark ? 0.7 : 0.35;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  /* ---------- Scroll scrub ---------- */
  let scrollProgress = 0;
  let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
  if (!reducedMotion) {
    registerGsap();
    const triggerEl = document.querySelector("#problem") ?? document.body;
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

  const update = (time: number, delta: number) => {
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    const p = scrollProgress;
    camera.position.set(smooth.x * 0.7, 0.5 - smooth.y * 0.4 + p * 0.3, 9.2 - p * 1.2);
    camera.lookAt(0, 0, 0);

    const expand = 1 + p * 0.32;
    for (let i = 0; i < shards.length; i++) {
      const s = shards[i];
      const pulse = 1 + Math.sin(time * s.speed + s.phase) * 0.05;
      s.mesh.position.copy(s.base).multiplyScalar(expand * pulse);
      s.mesh.position.y += Math.sin(time * 0.5 + s.phase) * 0.08;
      s.mesh.rotation.x += s.spin.x * delta;
      s.mesh.rotation.y += s.spin.y * delta;
      s.mesh.rotation.z += s.spin.z * delta;
      s.mesh.scale.setScalar(s.baseScale);
    }

    coreGroup.rotation.y = time * 0.12 + p * 0.6;
    coreGroup.rotation.x = Math.sin(time * 0.25) * 0.12;
    coreWire.rotation.y = -time * 0.2;
    coreWire.rotation.x = time * 0.12;
    ringSpin.rotation.y -= delta * 0.16;
    ringTilt.rotation.z = 0.28 + p * 0.35;
    particles.rotation.y = time * 0.03 + p * 0.5;
    world.rotation.y = smooth.x * 0.08;
    world.rotation.x = smooth.y * 0.05;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    if (aspect > 1.12) {
      world.position.x = 1.4;
      world.scale.setScalar(Math.min(1, aspect * 0.66));
    } else {
      world.position.x = 0;
      world.scale.setScalar(Math.min(0.95, Math.max(0.62, aspect * 1.05)));
    }
    camera.fov = aspect < 0.85 ? 58 : 46;
    camera.updateProjectionMatrix();
  };

  // Static composed frame
  camera.position.set(0, 0.5, 9.2);
  camera.lookAt(0, 0, 0);
  world.rotation.set(0.02, 0.25, 0);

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

export function ProblemScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupProblem} className={`h-full w-full ${className}`} />;
}
