/**
 * `<NotFoundScene>` — bold sculptural 3D "404" world for the not-found page.
 *
 * Procedural composition: a chunky extruded 3D "404" built from bevel-edged bars floating in
 * front of broken orbit rings, a shell of drifting shards (tetrahedra / octahedra), a wire
 * constellation, a particle field and a perspective floor grid. Theme-aware via MutationObserver;
 * reduced motion renders one composed static frame (handled by `ThreeStage`, which caps DPR at 2,
 * pauses offscreen and disposes all resources on unmount).
 */
"use client";

import * as THREE from "three";
import { ThreeStage, type ThreeStageSetup } from "./ThreeStage";
import { observeTheme, seededRandom } from "./sceneUtils";

const setupNotFoundScene: ThreeStageSetup = ({ scene, camera, renderer, isDark, reducedMotion }) => {
  const rng = seededRandom(4040);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  const keyLight = new THREE.DirectionalLight(0x5eead4, 2.3);
  keyLight.position.set(4, 7, 8);
  const rimLight = new THREE.PointLight(0x38bdf8, 14, 30);
  rimLight.position.set(-7, -2, 4);
  const frontLight = new THREE.PointLight(0x2dd4bf, 9, 22);
  frontLight.position.set(2, 1, 5);
  scene.add(ambient, keyLight, rimLight, frontLight);

  const digitMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    emissive: 0x0f766e,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.25,
    flatShading: false,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x14b8a6,
    emissiveIntensity: 0.7,
    metalness: 0.55,
    roughness: 0.25,
  });
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const shardMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    emissive: 0x0f766e,
    emissiveIntensity: 0.45,
    metalness: 0.45,
    roughness: 0.3,
    flatShading: true,
  });
  const particleMat = new THREE.PointsMaterial({
    color: 0x99f6e4,
    size: 0.06,
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const constellationMat = new THREE.LineBasicMaterial({
    color: 0x2dd4bf,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const constellationPointsMat = new THREE.PointsMaterial({
    color: 0x99f6e4,
    size: 0.085,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    sizeAttenuation: true,
  });

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- Extruded 3D "404" ---------- */
  const digitsGroup = new THREE.Group();
  digitsGroup.position.set(0, 0.15, -0.4);
  world.add(digitsGroup);

  const DEPTH = 0.72;

  const addBar = (
    parent: THREE.Group,
    w: number,
    h: number,
    x: number,
    y: number,
    rotationZ = 0,
    mat: THREE.Material = digitMat,
  ) => {
    const geo = new THREE.BoxGeometry(w, h, DEPTH);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, 0);
    mesh.rotation.z = rotationZ;
    parent.add(mesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
    edges.position.copy(mesh.position);
    edges.rotation.copy(mesh.rotation);
    parent.add(edges);
  };

  const makeFour = () => {
    const g = new THREE.Group();
    // diagonal from top-right to lower-left
    addBar(g, 0.44, 2.35, -0.08, 0.38, -0.74);
    // horizontal crossbar
    addBar(g, 2.15, 0.42, -0.1, -0.48);
    // full-height right stem
    addBar(g, 0.46, 2.85, 0.74, 0, 0, accentMat);
    return g;
  };

  const makeZero = () => {
    const g = new THREE.Group();
    addBar(g, 1.85, 0.44, 0, 1.2);
    addBar(g, 1.85, 0.44, 0, -1.2);
    addBar(g, 0.46, 2.85, -0.7, 0);
    addBar(g, 0.46, 2.85, 0.7, 0, 0, accentMat);
    return g;
  };

  const leftFour = makeFour();
  leftFour.position.x = -2.35;
  leftFour.rotation.y = 0.22;
  const zero = makeZero();
  zero.rotation.y = 0;
  const rightFour = makeFour();
  rightFour.position.x = 2.35;
  rightFour.rotation.y = -0.22;
  digitsGroup.add(leftFour, zero, rightFour);

  /* ---------- Broken orbit rings ---------- */
  const ringSpecs = [
    { radius: 3.65, tiltX: 1.08, tiltZ: 0.34, arc: Math.PI * 1.35, speed: 0.22, tube: 0.02 },
    { radius: 4.35, tiltX: 1.38, tiltZ: -0.42, arc: Math.PI * 1.05, speed: -0.16, tube: 0.014 },
  ];
  const ringSpinGroups: Array<{ spin: THREE.Group; speed: number }> = [];
  ringSpecs.forEach((spec, idx) => {
    const tilt = new THREE.Group();
    tilt.rotation.set(spec.tiltX, 0, spec.tiltZ);
    const spin = new THREE.Group();
    spin.rotation.y = idx * 1.5;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, spec.tube, 8, 120, spec.arc),
      ringMat,
    );
    ring.rotation.x = Math.PI / 2;
    spin.add(ring);
    tilt.add(spin);
    world.add(tilt);
    ringSpinGroups.push({ spin, speed: spec.speed });
  });

  /* ---------- Drifting shards ---------- */
  type Shard = {
    mesh: THREE.Mesh;
    base: THREE.Vector3;
    phase: number;
    speed: number;
    spinX: number;
    spinY: number;
  };
  const shards: Shard[] = [];
  const shardGeos = [
    new THREE.TetrahedronGeometry(0.28, 0),
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.BoxGeometry(0.36, 0.36, 0.1),
  ];
  const SHARD_COUNT = 14;
  for (let i = 0; i < SHARD_COUNT; i++) {
    const angle = (i / SHARD_COUNT) * Math.PI * 2 + rng() * 0.3;
    const radius = 3.6 + rng() * 1.9;
    const base = new THREE.Vector3(
      Math.cos(angle) * radius * 1.25,
      (rng() - 0.5) * 4.4,
      Math.sin(angle) * radius * 0.7 - 1.1,
    );
    const mesh = new THREE.Mesh(shardGeos[i % shardGeos.length], shardMat);
    mesh.position.copy(base);
    mesh.rotation.set(rng() * Math.PI, rng() * Math.PI, rng() * Math.PI);
    world.add(mesh);
    shards.push({
      mesh,
      base,
      phase: rng() * Math.PI * 2,
      speed: 0.35 + rng() * 0.45,
      spinX: 0.2 + rng() * 0.35,
      spinY: 0.15 + rng() * 0.3,
    });
  }

  /* ---------- Particles + constellation ---------- */
  const PARTICLE_COUNT = 280;
  const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    particlePositions[i * 3] = (rng() - 0.5) * 17;
    particlePositions[i * 3 + 1] = (rng() - 0.5) * 9.5;
    particlePositions[i * 3 + 2] = -8 + rng() * 12;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeo, particleMat);
  world.add(particles);

  const NODE_COUNT = 56;
  const nodePositions = new Float32Array(NODE_COUNT * 3);
  for (let i = 0; i < NODE_COUNT; i++) {
    const a = rng() * Math.PI * 2;
    const b = Math.acos(2 * rng() - 1);
    const rr = 3.4 + rng() * 3.6;
    nodePositions[i * 3] = Math.sin(b) * Math.cos(a) * rr;
    nodePositions[i * 3 + 1] = Math.cos(b) * rr * 0.55;
    nodePositions[i * 3 + 2] = Math.sin(b) * Math.sin(a) * rr * 0.7 - 1.4;
  }
  const constellationPositions: number[] = [];
  let edgeCount = 0;
  for (let i = 0; i < NODE_COUNT && edgeCount < 80; i++) {
    for (let j = i + 1; j < NODE_COUNT && edgeCount < 80; j++) {
      const dx = nodePositions[i * 3] - nodePositions[j * 3];
      const dy = nodePositions[i * 3 + 1] - nodePositions[j * 3 + 1];
      const dz = nodePositions[i * 3 + 2] - nodePositions[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < 4.4 && rng() < 0.5) {
        constellationPositions.push(
          nodePositions[i * 3],
          nodePositions[i * 3 + 1],
          nodePositions[i * 3 + 2],
          nodePositions[j * 3],
          nodePositions[j * 3 + 1],
          nodePositions[j * 3 + 2],
        );
        edgeCount++;
      }
    }
  }
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodePositions, 3));
  const constellationNodes = new THREE.Points(nodeGeo, constellationPointsMat);
  const constellationLineGeo = new THREE.BufferGeometry();
  constellationLineGeo.setAttribute("position", new THREE.Float32BufferAttribute(constellationPositions, 3));
  const constellationLines = new THREE.LineSegments(constellationLineGeo, constellationMat);
  const constellationGroup = new THREE.Group();
  constellationGroup.add(constellationLines, constellationNodes);
  world.add(constellationGroup);

  /* ---------- Perspective floor grid ---------- */
  const grid = new THREE.GridHelper(30, 30, 0x2dd4bf, 0x0f766e);
  grid.position.set(0, -2.75, -2.5);
  const gridMat = grid.material as THREE.LineBasicMaterial;
  gridMat.transparent = true;
  gridMat.opacity = 0.24;
  gridMat.depthWrite = false;
  world.add(grid);

  /* ---------- Theme ---------- */
  const applyTheme = () => {
    const dark = isDark();
    ambient.intensity = dark ? 0.55 : 0.95;
    keyLight.intensity = dark ? 2.4 : 2.0;
    rimLight.intensity = dark ? 15 : 8;
    frontLight.intensity = dark ? 10 : 6;

    digitMat.color.setHex(dark ? 0x0f766e : 0x115e59);
    digitMat.emissive.setHex(dark ? 0x14b8a6 : 0x0f766e);
    digitMat.emissiveIntensity = dark ? 0.55 : 0.35;

    accentMat.color.setHex(dark ? 0x2dd4bf : 0x14b8a6);
    accentMat.emissive.setHex(dark ? 0x5eead4 : 0x0d9488);
    accentMat.emissiveIntensity = dark ? 0.6 : 0.35;

    edgeMat.color.setHex(dark ? 0x99f6e4 : 0x5eead4);
    edgeMat.opacity = dark ? 0.85 : 0.7;

    ringMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    ringMat.opacity = dark ? 0.5 : 0.42;

    shardMat.color.setHex(dark ? 0x14b8a6 : 0x5eead4);
    shardMat.emissive.setHex(dark ? 0x0f766e : 0x14b8a6);
    shardMat.emissiveIntensity = dark ? 0.5 : 0.28;

    particleMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    particleMat.opacity = dark ? 0.6 : 0.42;
    constellationMat.color.setHex(dark ? 0x2dd4bf : 0x0d9488);
    constellationMat.opacity = dark ? 0.24 : 0.18;
    constellationPointsMat.color.setHex(dark ? 0x99f6e4 : 0x0d9488);
    constellationPointsMat.opacity = dark ? 0.75 : 0.55;

    gridMat.color.setHex(dark ? 0x2dd4bf : 0x0f766e);
    gridMat.opacity = dark ? 0.26 : 0.16;
  };
  applyTheme();

  const render = () => renderer.render(scene, camera);
  const stopTheme = observeTheme(() => {
    applyTheme();
    render();
  });

  /* ---------- Pointer parallax (disabled for reduced motion) ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const onPointerMove = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  /* ---------- Initial composed frame ---------- */
  camera.position.set(0, 0.1, 9.6);
  camera.lookAt(0, 0, -0.4);
  let viewScale = 1;

  const update = (time: number, delta: number) => {
    const k = 1 - Math.exp(-delta * 3.5);
    smooth.x += (pointer.x - smooth.x) * k;
    smooth.y += (pointer.y - smooth.y) * k;

    camera.position.x = smooth.x * 0.6;
    camera.position.y = 0.1 + smooth.y * 0.35;
    camera.position.z = 9.6;
    camera.lookAt(0, 0, -0.4);

    world.rotation.y = Math.sin(time * 0.05) * 0.05 + smooth.x * 0.1;
    world.rotation.x = smooth.y * 0.04;

    digitsGroup.position.y = 0.15 + Math.sin(time * 0.55) * 0.12;
    digitsGroup.rotation.y = Math.sin(time * 0.3) * 0.28 + smooth.x * 0.12;
    digitsGroup.rotation.x = Math.sin(time * 0.42) * 0.06;
    digitsGroup.scale.setScalar(viewScale);

    leftFour.position.z = Math.sin(time * 0.8) * 0.16;
    rightFour.position.z = Math.cos(time * 0.72) * 0.16;
    zero.rotation.z = Math.sin(time * 0.35) * 0.04;

    ringSpinGroups.forEach((group) => {
      group.spin.rotation.y += group.speed * delta;
    });

    for (let i = 0; i < shards.length; i++) {
      const shard = shards[i];
      const bob = Math.sin(time * shard.speed + shard.phase) * 0.22;
      shard.mesh.position.set(shard.base.x, shard.base.y + bob, shard.base.z);
      shard.mesh.rotation.x += delta * shard.spinX;
      shard.mesh.rotation.y += delta * shard.spinY;
    }

    particles.rotation.y = time * 0.02;
    constellationGroup.rotation.y = time * 0.025;
    constellationGroup.rotation.x = Math.sin(time * 0.06) * 0.04;
  };

  const resize = (width: number, height: number) => {
    const aspect = width / height;
    camera.fov = aspect < 0.8 ? 58 : 46;
    camera.updateProjectionMatrix();
    viewScale = aspect < 0.8 ? 0.66 : aspect < 1.15 ? 0.82 : 1;
    digitsGroup.scale.setScalar(viewScale);
  };

  return {
    update,
    resize,
    render,
    dispose: () => {
      window.removeEventListener("pointermove", onPointerMove);
      stopTheme();
    },
  };
};

export function NotFoundScene({ className = "" }: { className?: string }): React.JSX.Element {
  return <ThreeStage setup={setupNotFoundScene} className={`h-full w-full ${className}`} />;
}

export default NotFoundScene;
