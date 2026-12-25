/**
 * `<WorldBackground>` — rich fixed global WebGL world rendered once in `layout.tsx`.
 *
 * Layers: a deep perspective terrain/horizon grid, floating teal monoliths with emissive edges,
 * a connected logistics network of orbiting nodes + link lines, tilted orbital rings, wireframe
 * artefacts, a particle field and distance fog. A GSAP ScrollTrigger scrubs a smooth camera path
 * across the whole document; the pointer adds parallax; theme changes (MutationObserver on
 * `<html class>`) swap the palette; reduced motion renders a single composed static frame.
 *
 * Mounted as `position: fixed; inset: 0; z-index: 0; pointer-events: none` behind the
 * `relative z-10` spatial shell.
 */
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { ScrollTrigger, registerGsap } from "@/lib/motion";
import { observeTheme, seededRandom, worldPalette } from "./sceneUtils";

const setupWorld: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(20261225);
  const palette = worldPalette(isDark());
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  /* ---------- Fog / depth ---------- */
  const fog = new THREE.Fog(palette.fog, 16, 46);
  scene.fog = fog;

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Terrain / horizon grid ---------- */
  const gridPositions: number[] = [];
  const GRID_X = 34;
  const GRID_Z_NEAR = 12;
  const GRID_Z_FAR = -54;
  const GRID_STEP = 2;
  for (let x = -GRID_X; x <= GRID_X + 0.001; x += GRID_STEP) {
    gridPositions.push(x, 0, GRID_Z_FAR, x, 0, GRID_Z_NEAR);
  }
  for (let z = GRID_Z_FAR; z <= GRID_Z_NEAR + 0.001; z += GRID_STEP) {
    gridPositions.push(-GRID_X, 0, z, GRID_X, 0, z);
  }
  const gridGeo = track(new THREE.BufferGeometry());
  gridGeo.setAttribute("position", new THREE.Float32BufferAttribute(gridPositions, 3));
  const gridMat = track(
    new THREE.LineBasicMaterial({
      color: palette.grid,
      transparent: true,
      opacity: palette.gridOpacity,
      depthWrite: false,
    }),
  );
  const terrain = new THREE.LineSegments(gridGeo, gridMat);
  terrain.position.set(0, -5.2, -6);
  world.add(terrain);

  // A second, sparser horizon plane far back for depth stacking
  const farGridGeo = track(new THREE.BufferGeometry());
  const farPositions: number[] = [];
  for (let x = -60; x <= 60; x += 4) farPositions.push(x, 0, -70, x, 0, -22);
  for (let z = -70; z <= -22; z += 4) farPositions.push(-60, 0, z, 60, 0, z);
  farGridGeo.setAttribute("position", new THREE.Float32BufferAttribute(farPositions, 3));
  const farGrid = new THREE.LineSegments(farGridGeo, gridMat);
  farGrid.position.set(0, -3.2, -8);
  world.add(farGrid);

  /* ---------- Floating monoliths (tall 3D slabs with emissive edges) ---------- */
  const monolithGeo = track(new THREE.BoxGeometry(1, 1, 1));
  monolithGeo.translate(0, 0.5, 0);
  const monolithEdgesGeo = track(new THREE.EdgesGeometry(monolithGeo));
  const monolithMat = track(
    new THREE.MeshStandardMaterial({
      color: palette.monolith,
      emissive: palette.monolithEmissive,
      emissiveIntensity: palette.monolithEmissiveIntensity,
      metalness: 0.55,
      roughness: 0.32,
      transparent: true,
      opacity: palette.monolithOpacity,
    }),
  );
  const edgeMat = track(
    new THREE.LineBasicMaterial({
      color: palette.edge,
      transparent: true,
      opacity: palette.edgeOpacity,
      depthWrite: false,
    }),
  );

  type Monolith = { group: THREE.Group; baseY: number; phase: number; sway: number };
  const monoliths: Monolith[] = [];
  const MONOLITH_SPECS: Array<{ x: number; z: number; w: number; h: number; d: number }> = [
    { x: -8.6, z: -2, w: 1.5, h: 6.4, d: 1.5 },
    { x: 8.2, z: -3, w: 1.4, h: 7.2, d: 1.4 },
    { x: -11.5, z: -9, w: 1.8, h: 8.6, d: 1.8 },
    { x: 11.8, z: -10, w: 1.6, h: 9.4, d: 1.6 },
    { x: -6.2, z: -13, w: 2.0, h: 10.5, d: 2.0 },
    { x: 6.6, z: -15, w: 1.8, h: 11.5, d: 1.8 },
    { x: -14.5, z: -20, w: 2.4, h: 13, d: 2.4 },
    { x: 14.2, z: -22, w: 2.2, h: 14, d: 2.2 },
    { x: -3.6, z: -24, w: 1.6, h: 9, d: 1.6 },
    { x: 3.2, z: -26, w: 1.8, h: 10, d: 1.8 },
    { x: 0.2, z: -32, w: 2.6, h: 15, d: 2.6 },
  ];
  MONOLITH_SPECS.forEach((spec, i) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(monolithGeo, monolithMat);
    mesh.scale.set(spec.w, spec.h, spec.d);
    const edges = new THREE.LineSegments(monolithEdgesGeo, edgeMat);
    edges.scale.copy(mesh.scale);
    group.add(mesh, edges);
    const baseY = -5.2 + (i % 3 === 0 ? 0.2 : -0.6 + rng() * 1.2);
    group.position.set(spec.x, baseY, spec.z);
    group.rotation.y = (rng() - 0.5) * 0.5;
    world.add(group);
    monoliths.push({ group, baseY, phase: rng() * Math.PI * 2, sway: 0.12 + rng() * 0.12 });
  });

  /* ---------- Orbital rings around the core ---------- */
  const ringMat = track(
    new THREE.MeshBasicMaterial({
      color: palette.wire,
      transparent: true,
      opacity: palette.wireOpacity,
      depthWrite: false,
    }),
  );
  const orbitCenter = new THREE.Group();
  orbitCenter.position.set(0, 1.1, -6);
  world.add(orbitCenter);

  const orbitGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  const nodeGeo = track(new THREE.SphereGeometry(0.11, 12, 12));
  const nodeMat = track(
    new THREE.MeshBasicMaterial({
      color: palette.node,
      transparent: true,
      opacity: palette.nodeOpacity,
      depthWrite: false,
    }),
  );
  const ringSpecs = [
    { r: 4.8, tiltX: 1.2, tiltZ: 0.22, speed: 0.16, nodes: 5 },
    { r: 6.6, tiltX: 1.38, tiltZ: -0.32, speed: -0.11, nodes: 7 },
    { r: 8.4, tiltX: 0.95, tiltZ: 0.45, speed: 0.07, nodes: 6 },
  ];
  ringSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 0.8;
    const geo = track(new THREE.TorusGeometry(spec.r, 0.018, 6, 140));
    const ring = new THREE.Mesh(geo, ringMat);
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    for (let n = 0; n < spec.nodes; n++) {
      const angle = (n / spec.nodes) * Math.PI * 2 + rng() * 0.5;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(angle) * spec.r, 0, Math.sin(angle) * spec.r);
      node.scale.setScalar(0.8 + rng() * 0.8);
      spin.add(node);
    }
    tilt.add(spin);
    orbitCenter.add(tilt);
    orbitGroups.push({ spin, speed: spec.speed });
  });

  /* ---------- Logistics network: nodes + links ---------- */
  const NODE_COUNT = 34;
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push(new THREE.Vector3((rng() - 0.5) * 22, -2.5 + rng() * 9, -18 + rng() * 15));
  }
  const networkPositions = new Float32Array(NODE_COUNT * 3);
  nodes.forEach((n, i) => {
    networkPositions[i * 3] = n.x;
    networkPositions[i * 3 + 1] = n.y;
    networkPositions[i * 3 + 2] = n.z;
  });
  const nodeGeoPoints = track(new THREE.BufferGeometry());
  nodeGeoPoints.setAttribute("position", new THREE.BufferAttribute(networkPositions, 3));
  const nodePointsMat = track(
    new THREE.PointsMaterial({
      color: palette.node,
      size: 0.16,
      transparent: true,
      opacity: palette.nodeOpacity,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const nodePoints = new THREE.Points(nodeGeoPoints, nodePointsMat);

  const linePositions: number[] = [];
  const seenEdges = new Set<string>();
  let edgeCount = 0;
  for (let i = 0; i < NODE_COUNT && edgeCount < 130; i++) {
    const distances: Array<{ j: number; d: number }> = [];
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < 5.4) distances.push({ j, d });
    }
    distances.sort((a, b) => a.d - b.d);
    for (const { j } of distances.slice(0, 4)) {
      const key = `${i}-${j}`;
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      const a = nodes[i];
      const b = nodes[j];
      linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      edgeCount++;
    }
  }
  const lineGeo = track(new THREE.BufferGeometry());
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  const lineMat = track(
    new THREE.LineBasicMaterial({
      color: palette.line,
      transparent: true,
      opacity: palette.lineOpacity,
      depthWrite: false,
    }),
  );
  const networkLines = new THREE.LineSegments(lineGeo, lineMat);
  const network = new THREE.Group();
  network.add(nodePoints, networkLines);
  world.add(network);

  /* ---------- Particle field ---------- */
  const STAR_COUNT = 900;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    starPositions[i * 3] = (rng() - 0.5) * 44;
    starPositions[i * 3 + 1] = -4 + rng() * 24;
    starPositions[i * 3 + 2] = -40 + rng() * 46;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = track(
    new THREE.PointsMaterial({
      color: palette.star,
      size: 0.075,
      transparent: true,
      opacity: palette.starOpacity,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const stars = new THREE.Points(starGeo, starMat);
  world.add(stars);

  /* ---------- Theme handling ---------- */
  const applyTheme = () => {
    const p = worldPalette(isDark());
    fog.color.setHex(p.fog);
    gridMat.color.setHex(p.grid);
    gridMat.opacity = p.gridOpacity;
    monolithMat.color.setHex(p.monolith);
    monolithMat.emissive.setHex(p.monolithEmissive);
    monolithMat.emissiveIntensity = p.monolithEmissiveIntensity;
    monolithMat.opacity = p.monolithOpacity;
    edgeMat.color.setHex(p.edge);
    edgeMat.opacity = p.edgeOpacity;
    ringMat.color.setHex(p.wire);
    ringMat.opacity = p.wireOpacity;
    nodeMat.color.setHex(p.node);
    nodeMat.opacity = p.nodeOpacity;
    nodePointsMat.color.setHex(p.node);
    nodePointsMat.opacity = p.nodeOpacity;
    lineMat.color.setHex(p.line);
    lineMat.opacity = p.lineOpacity;
    starMat.color.setHex(p.star);
    starMat.opacity = p.starOpacity;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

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

  const lookTarget = new THREE.Vector3();
  let runningUpdate = false;

  /** Composes the camera path + object motion for a given scroll progress and time. */
  const pose = (progress: number, time: number) => {
    const px = smooth.x * 1.1;
    const py = smooth.y * 0.7;

    // Orbiting camera path across the document height.
    const orbit = progress * Math.PI * 2;
    camera.position.set(
      Math.sin(orbit) * 3.6 + px,
      2.2 + Math.sin(progress * Math.PI) * 2.4 - py,
      13.2 - Math.sin(progress * Math.PI) * 2.4,
    );
    lookTarget.set(Math.sin(orbit * 0.5) * 2.4, 0.4 + Math.cos(orbit) * 1.2, -6);
    camera.lookAt(lookTarget);

    orbitCenter.rotation.z = progress * Math.PI * 0.8;
    network.rotation.y = Math.sin(time * 0.05) * 0.08 + progress * 0.8;
    stars.rotation.y = time * 0.006 + progress * 0.5;
    terrain.rotation.y = Math.sin(time * 0.02) * 0.015;
    farGrid.rotation.y = -Math.sin(time * 0.015) * 0.01;
    world.rotation.y = smooth.x * 0.05 + Math.sin(time * 0.06) * 0.03;

    for (let i = 0; i < monoliths.length; i++) {
      const m = monoliths[i];
      m.group.position.y = m.baseY + Math.sin(time * 0.45 + m.phase) * m.sway;
      m.group.rotation.y += Math.sin(time * 0.2 + m.phase) * 0.0004;
    }
  };

  /* ---------- Scroll-driven camera path ---------- */
  let scrollProgress = 0;
  let scrollTrigger: ReturnType<typeof ScrollTrigger.create> | null = null;
  if (!reducedMotion) {
    registerGsap();
    scrollTrigger = ScrollTrigger.create({
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: 1,
      onUpdate: (self) => {
        scrollProgress = self.progress;
        if (!runningUpdate) {
          // Scroll can move before the rAF loop starts (e.g. offscreen initial state); render a
          // composed frame immediately so the world follows the camera path.
          pose(self.progress, 0);
          render();
        }
      },
    });
  }

  const update = (time: number, delta: number) => {
    runningUpdate = true;
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;
    pose(scrollProgress, time);

    for (let i = 0; i < orbitGroups.length; i++) {
      orbitGroups[i].spin.rotation.y += orbitGroups[i].speed * delta;
    }
    starMat.opacity = (isDark() ? 0.65 : 0.42) * (0.85 + 0.15 * Math.sin(time * 0.7));
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.85 ? 62 : aspect < 1.35 ? 54 : 47;
    camera.updateProjectionMatrix();
  };

  // Static composed frame (also the reduced-motion view).
  pose(0.14, 0);
  render();

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      scrollTrigger?.kill();
      stopTheme();
      scene.fog = null;
      disposables.forEach((d) => d.dispose());
    },
  };
};

export function WorldBackground(): React.JSX.Element {
  const pathname = usePathname();

  // Route changes alter document height without a window resize; keep the scroll range fresh.
  useEffect(() => {
    if (!pathname) return;
    registerGsap();
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      data-testid="world-background"
    >
      <div className="world-backdrop absolute inset-0" />
      <ThreeStage setup={setupWorld} className="h-full w-full" />
    </div>
  );
}
