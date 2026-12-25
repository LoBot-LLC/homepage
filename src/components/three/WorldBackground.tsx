/**
 * `<WorldBackground>` — fixed global WebGL backdrop rendered once in `layout.tsx`.
 *
 * Layers: starfield particles, a connected logistics network (nodes + lines), slowly rotating
 * wireframe artefacts (icosahedron, tori, octahedron), mouse parallax and a GSAP ScrollTrigger
 * scrub that flies the camera / rotates the world with page scroll. Theme-aware via a
 * MutationObserver on `<html class>`; reduced motion renders a single static frame.
 *
 * Mounted as `position: fixed; inset: 0; z-index: 0; pointer-events: none` behind the
 * `relative z-10` content wrapper.
 */
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { ScrollTrigger, registerGsap } from "@/lib/motion";
import { observeTheme, seededRandom, worldPalette } from "./sceneUtils";
import * as THREE from "three";

const setupWorld: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  camera.position.set(0, 0, 10);
  camera.lookAt(0, 0, 0);

  const rng = seededRandom(20261225);
  const palette = worldPalette(isDark());
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Starfield particles ---------- */
  const STAR_COUNT = 850;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    starPositions[i * 3] = (rng() - 0.5) * 30;
    starPositions[i * 3 + 1] = (rng() - 0.5) * 18;
    starPositions[i * 3 + 2] = -14 + rng() * 16;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  const starMat = track(
    new THREE.PointsMaterial({
      color: palette.star,
      size: 0.05,
      transparent: true,
      opacity: palette.starOpacity,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------- Logistics network: nodes + lines ---------- */
  const NODE_COUNT = 28;
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    nodes.push(
      new THREE.Vector3((rng() - 0.5) * 18, (rng() - 0.5) * 10, -8 + rng() * 7),
    );
  }
  const nodePositions = new Float32Array(NODE_COUNT * 3);
  nodes.forEach((n, i) => {
    nodePositions[i * 3] = n.x;
    nodePositions[i * 3 + 1] = n.y;
    nodePositions[i * 3 + 2] = n.z;
  });
  const nodeGeo = track(new THREE.BufferGeometry());
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  const nodeMat = track(
    new THREE.PointsMaterial({
      color: palette.node,
      size: 0.14,
      transparent: true,
      opacity: palette.nodeOpacity,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const nodePoints = new THREE.Points(nodeGeo, nodeMat);

  const linePositions: number[] = [];
  const seenEdges = new Set<string>();
  let edgeCount = 0;
  for (let i = 0; i < NODE_COUNT && edgeCount < 110; i++) {
    const distances: Array<{ j: number; d: number }> = [];
    for (let j = i + 1; j < NODE_COUNT; j++) {
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < 4.4) distances.push({ j, d });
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

  /* ---------- Rotating wireframe artefacts ---------- */
  const wireMat = track(
    new THREE.MeshBasicMaterial({
      color: palette.wire,
      wireframe: true,
      transparent: true,
      opacity: palette.wireOpacity,
      depthWrite: false,
    }),
  );

  type Artefact = { mesh: THREE.Mesh; sx: number; sy: number; phase: number; bob: number };
  const artefacts: Artefact[] = [];

  const icoGeo = track(new THREE.IcosahedronGeometry(2.1, 0));
  const ico = new THREE.Mesh(icoGeo, wireMat);
  ico.position.set(-5.8, 2.4, -6);
  ico.rotation.set(0.4, 0.2, 0);
  world.add(ico);
  artefacts.push({ mesh: ico, sx: 0.05, sy: 0.08, phase: 0.4, bob: 0.25 });

  const torusGeo = track(new THREE.TorusGeometry(2.9, 0.018, 6, 96));
  const torus = new THREE.Mesh(torusGeo, wireMat);
  torus.position.set(5.8, -2.1, -7.5);
  torus.rotation.set(1.05, 0.35, 0.2);
  world.add(torus);
  artefacts.push({ mesh: torus, sx: 0.02, sy: -0.1, phase: 1.7, bob: 0.18 });

  const torusSmallGeo = track(new THREE.TorusGeometry(1.5, 0.014, 6, 72));
  const torusSmall = new THREE.Mesh(torusSmallGeo, wireMat);
  torusSmall.position.set(4.6, 3.4, -7);
  torusSmall.rotation.set(0.5, 0.9, 0.4);
  world.add(torusSmall);
  artefacts.push({ mesh: torusSmall, sx: 0.07, sy: 0.12, phase: 3.1, bob: 0.22 });

  const octaGeo = track(new THREE.OctahedronGeometry(0.95, 0));
  const octa = new THREE.Mesh(octaGeo, wireMat);
  octa.position.set(-4.2, -3.2, -5);
  octa.rotation.set(0.2, 0.6, 0.1);
  world.add(octa);
  artefacts.push({ mesh: octa, sx: 0.09, sy: 0.07, phase: 2.2, bob: 0.3 });

  const dodecaGeo = track(new THREE.DodecahedronGeometry(0.7, 0));
  const dodeca = new THREE.Mesh(dodecaGeo, wireMat);
  dodeca.position.set(1.6, 4.1, -9);
  dodeca.rotation.set(0.7, 0.1, 0.3);
  world.add(dodeca);
  artefacts.push({ mesh: dodeca, sx: 0.06, sy: -0.09, phase: 4.4, bob: 0.16 });

  /* ---------- Theme handling ---------- */
  const applyTheme = () => {
    const p = worldPalette(isDark());
    starMat.color.setHex(p.star);
    starMat.opacity = p.starOpacity;
    nodeMat.color.setHex(p.node);
    nodeMat.opacity = p.nodeOpacity;
    lineMat.color.setHex(p.line);
    lineMat.opacity = p.lineOpacity;
    wireMat.color.setHex(p.wire);
    wireMat.opacity = p.wireOpacity;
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

  /* ---------- Scroll-driven camera flight (GSAP ScrollTrigger owns progress) ---------- */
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
      },
    });
  }

  /* ---------- Update loop ---------- */
  const update = (time: number, delta: number) => {
    const k = Math.min(1, delta * 3);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    camera.position.x = smooth.x * 0.65;
    camera.position.y = -smooth.y * 0.4 - scrollProgress * 1.3;
    camera.position.z = 10 - scrollProgress * 1.6;
    camera.lookAt(0, scrollProgress * 0.35, 0);

    world.rotation.y = scrollProgress * Math.PI * 1.5 + time * 0.018;
    world.rotation.x = scrollProgress * 0.32 + Math.sin(time * 0.09) * 0.05;

    stars.rotation.y = time * 0.006 + scrollProgress * 0.5;
    stars.rotation.x = scrollProgress * 0.12;

    for (let i = 0; i < artefacts.length; i++) {
      const a = artefacts[i];
      a.mesh.rotation.x += a.sx * delta;
      a.mesh.rotation.y += a.sy * delta;
      a.mesh.position.y += Math.sin(time * 0.4 + a.phase) * a.bob * delta * 0.35;
    }
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.85 ? 60 : aspect < 1.35 ? 52 : 45;
    camera.updateProjectionMatrix();
  };

  // Static state for reduced motion: a well-composed frame.
  camera.position.set(0.2, 0.1, 10);
  camera.lookAt(0, 0, 0);
  world.rotation.set(0.08, 0.4, 0);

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
