/**
 * `<NotFoundScene>` — immersive 3D backdrop for the 404 page.
 *
 * A drifting wireframe globe, broken orbit rings (the "lost route"), floating fragment shards
 * and a soft particle field. Theme-aware via MutationObserver on `<html class>`; reduced motion
 * renders one static composed frame (handled by `ThreeStage`).
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupNotFoundScene: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(4040);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.0);
  keyLight.position.set(4, 6, 7);
  const rimLight = new THREE.PointLight(0x38bdf8, 10, 28);
  rimLight.position.set(-6, -2, 3);
  scene.add(ambient, keyLight, rimLight);

  const wireMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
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
      opacity: 0.42,
      depthWrite: false,
    }),
  );
  const shardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x14b8a6,
      emissive: 0x0f766e,
      emissiveIntensity: 0.5,
      metalness: 0.4,
      roughness: 0.3,
      flatShading: true,
    }),
  );
  const particleMat = track(
    new THREE.PointsMaterial({
      color: 0x99f6e4,
      size: 0.06,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  const axisMat = track(
    new THREE.LineBasicMaterial({
      color: 0x5eead4,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Globe + broken rings ---------- */
  const globeGroup = new THREE.Group();
  world.add(globeGroup);

  const globeGeo = track(new THREE.IcosahedronGeometry(1.7, 1));
  const globe = new THREE.Mesh(globeGeo, wireMat);
  const innerGeo = track(new THREE.IcosahedronGeometry(1.05, 0));
  const innerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f2f36,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.45,
      metalness: 0.4,
      roughness: 0.3,
      flatShading: true,
    }),
  );
  const innerGlobe = new THREE.Mesh(innerGeo, innerMat);
  globeGroup.add(globe, innerGlobe);

  const ringSpecs = [
    { radius: 2.6, tiltX: 1.0, tiltZ: 0.32, arc: Math.PI * 1.35, speed: 0.25 },
    { radius: 3.3, tiltX: 1.35, tiltZ: -0.4, arc: Math.PI * 1.05, speed: -0.18 },
  ];
  const spinGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  ringSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 1.4;
    const ringGeo = track(new THREE.TorusGeometry(spec.radius, 0.016, 8, 96, spec.arc));
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    tilt.add(spin);
    globeGroup.add(tilt);
    spinGroups.push({ spin, speed: spec.speed });
  });

  /* ---------- Floating shards ---------- */
  const shardGeo = track(new THREE.BoxGeometry(0.34, 0.34, 0.08));
  type Shard = { mesh: THREE.Mesh; base: THREE.Vector3; phase: number; speed: number };
  const shards: Shard[] = [];
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const radius = 3.1 + rng() * 1.6;
    const base = new THREE.Vector3(
      Math.cos(angle) * radius * 1.25,
      (rng() - 0.5) * 3.2,
      Math.sin(angle) * radius * 0.7 - 1,
    );
    const mesh = new THREE.Mesh(shardGeo, shardMat);
    mesh.position.copy(base);
    mesh.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    world.add(mesh);
    shards.push({ mesh, base, phase: rng() * Math.PI * 2, speed: 0.3 + rng() * 0.4 });
  }

  /* ---------- Particles + faint connecting axes ---------- */
  const PARTICLE_COUNT = 230;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = (rng() - 0.5) * 16;
    particlePositions[i * 3 + 1] = (rng() - 0.5) * 9;
    particlePositions[i * 3 + 2] = -8 + rng() * 10;
  }
  const particleGeo = track(new THREE.BufferGeometry());
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  const axisPositions: number[] = [];
  for (let i = 0; i < 26; i++) {
    const x = (rng() - 0.5) * 12;
    const y = (rng() - 0.5) * 7;
    const z = -6 + rng() * 6;
    const len = 0.5 + rng() * 1.1;
    axisPositions.push(x, y, z, x + len, y + len * 0.35, z);
  }
  const axisGeo = track(new THREE.BufferGeometry());
  axisGeo.setAttribute("position", new THREE.Float32BufferAttribute(axisPositions, 3));
  const axes = new THREE.LineSegments(axisGeo, axisMat);
  world.add(axes);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.7 : 0.95;
    keyLight.intensity = dark ? 2.1 : 1.9;
    rimLight.intensity = dark ? 11 : 6;
    wireMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    wireMat.opacity = dark ? 0.35 : 0.26;
    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    ringMat.opacity = dark ? 0.42 : 0.32;
    innerMat.color.setHex(dark ? 0x0f2f36 : 0xccfbf1);
    innerMat.emissive.setHex(dark ? 0x14b8a6 : 0x0f766e);
    innerMat.emissiveIntensity = dark ? 0.45 : 0.2;
    shardMat.color.setHex(dark ? 0x14b8a6 : 0x5eead4);
    shardMat.emissive.setHex(dark ? 0x0f766e : 0x14b8a6);
    shardMat.emissiveIntensity = dark ? 0.5 : 0.28;
    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.55 : 0.36;
    axisMat.color.setHex(dark ? 0x5eead4 : 0x0d9488);
    axisMat.opacity = dark ? 0.22 : 0.16;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  camera.position.set(0, 0, 8.6);
  camera.lookAt(0, 0, 0);

  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 3.5);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    camera.position.x = smooth.x * 0.55;
    camera.position.y = smooth.y * 0.35;
    camera.lookAt(0, 0, 0);

    world.rotation.y = Math.sin(time * 0.05) * 0.08 + smooth.x * 0.1;
    globeGroup.rotation.y = time * 0.1;
    globeGroup.rotation.x = Math.sin(time * 0.14) * 0.12;
    innerGlobe.rotation.y = -time * 0.22;
    innerGlobe.rotation.x = Math.sin(time * 0.2) * 0.2;

    spinGroups.forEach((group) => {
      group.spin.rotation.y += group.speed * delta;
    });

    for (let i = 0; i < shards.length; i++) {
      const shard = shards[i];
      const bob = Math.sin(time * shard.speed + shard.phase) * 0.2;
      shard.mesh.position.set(shard.base.x, shard.base.y + bob, shard.base.z);
      shard.mesh.rotation.x += delta * 0.25;
      shard.mesh.rotation.y += delta * 0.18;
    }

    particles.rotation.y = time * 0.02;
    axes.rotation.z = Math.sin(time * 0.1) * 0.02;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.8 ? 56 : 46;
    camera.updateProjectionMatrix();
  };

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      stopTheme();
      disposables.forEach((d) => d.dispose());
    },
  };
};

export function NotFoundScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupNotFoundScene} className={`h-full w-full ${className}`} />;
}
