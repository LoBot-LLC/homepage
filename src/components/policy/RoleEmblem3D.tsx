"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { ROLE_ACCENTS, type RoleAccent, type RoleId } from "../RoleLogos";

type Floater = { obj: THREE.Object3D; base: THREE.Vector3; speed: number; phase: number };

function std(
  color: string,
  options: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.35,
    roughness: 0.3,
    emissive: color,
    emissiveIntensity: 0.12,
    ...options,
  });
  material.userData.baseColor = color;
  return material;
}

function wire(color: string): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({
    color,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  material.userData.wire = true;
  return material;
}

function makeParticles(color: string, count: number, radius: number): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const r = radius * (0.55 + Math.random() * 0.55);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color,
    size: 0.035,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  return new THREE.Points(geometry, material);
}

function createEmblem(roleId: RoleId, accent: RoleAccent): THREE.Group {
  const group = new THREE.Group();
  const floaters: Floater[] = [];
  const addFloater = (obj: THREE.Object3D, speed: number, phase: number) => {
    floaters.push({ obj, base: obj.position.clone(), speed, phase });
  };

  switch (roleId) {
    case "software-engineer": {
      const core = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.62, 0.17, 140, 18),
        std(accent.hex, { metalness: 0.45, roughness: 0.22 }),
      );
      group.add(core);
      const cage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.18, 1), wire(accent.to));
      group.add(cage);
      for (let i = 0; i < 5; i += 1) {
        const node = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), std(accent.to));
        const angle = (i / 5) * Math.PI * 2;
        node.position.set(Math.cos(angle) * 1.5, i % 2 === 0 ? 0.45 : -0.45, Math.sin(angle) * 1.5);
        addFloater(node, 1.4 + i * 0.15, i * 1.1);
        group.add(node);
      }
      break;
    }
    case "devops-engineer": {
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.72, 0),
        std(accent.hex, { metalness: 0.5, roughness: 0.2 }),
      );
      group.add(core);
      ([-0.72, 0, 0.72] as const).forEach((y, i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.02 - Math.abs(y) * 0.12, 0.055, 12, 64),
          std(i === 1 ? accent.to : accent.hex, { metalness: 0.4, roughness: 0.35 }),
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        addFloater(ring, 0.8 + i * 0.25, i * 1.6);
        group.add(ring);
      });
      const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 1), wire(accent.to));
      group.add(shell);
      group.add(makeParticles(accent.to, 70, 2));
      break;
    }
    case "hr-specialist": {
      const hub = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.62, 2),
        std(accent.hex, { metalness: 0.3, roughness: 0.28 }),
      );
      group.add(hub);
      const people = 4;
      for (let i = 0; i < people; i += 1) {
        const angle = (i / people) * Math.PI * 2;
        const pos = new THREE.Vector3(Math.cos(angle) * 1.18, Math.sin(angle * 2) * 0.28, Math.sin(angle) * 1.18);
        const person = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 20), std(accent.to));
        person.position.copy(pos);
        addFloater(person, 0.9 + i * 0.1, i * 1.4);
        group.add(person);
        // Connector between hub and each person.
        const dir = new THREE.Vector3().subVectors(pos, new THREE.Vector3());
        const link = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, dir.length(), 8),
          std(accent.hex, { metalness: 0.1, roughness: 0.6 }),
        );
        link.position.copy(dir.clone().multiplyScalar(0.5));
        link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        group.add(link);
      }
      group.add(new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.025, 8, 80), wire(accent.to)));
      break;
    }
    case "external-relations-coordinator": {
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.14, 20, 80),
        std(accent.hex, { metalness: 0.45, roughness: 0.25 }),
      );
      ringA.position.x = -0.42;
      group.add(ringA);
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.14, 20, 80),
        std(accent.to, { metalness: 0.45, roughness: 0.25 }),
      );
      ringB.position.x = 0.42;
      ringB.rotation.y = Math.PI / 2.3;
      group.add(ringB);
      const bridge = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 24, 24),
        std(accent.to, { metalness: 0.6, roughness: 0.15 }),
      );
      group.add(bridge);
      const shell = new THREE.Mesh(new THREE.DodecahedronGeometry(1.42, 0), wire(accent.to));
      group.add(shell);
      group.add(makeParticles(accent.to, 60, 2.1));
      break;
    }
    case "market-research-analyst": {
      const heights = [0.55, 0.95, 0.75, 1.25, 0.85, 1.05, 0.65];
      heights.forEach((h, i) => {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, h, 0.22),
          std(i % 2 === 0 ? accent.hex : accent.to, { metalness: 0.3, roughness: 0.3 }),
        );
        bar.position.set((i - 3) * 0.31, -0.62 + h / 2, 0);
        group.add(bar);
      });
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.3, 0.045, 12, 72),
        std(accent.to, { metalness: 0.4, roughness: 0.35, transparent: true, opacity: 0.85 }),
      );
      ring.rotation.x = Math.PI / 2.2;
      addFloater(ring, 0.7, 0);
      group.add(ring);
      const lens = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.055, 12, 48),
        std(accent.to, { metalness: 0.5, roughness: 0.2 }),
      );
      lens.position.set(0.55, 0.72, 0.5);
      lens.rotation.set(0.5, 0.4, 0);
      addFloater(lens, 0.6, 1.2);
      group.add(lens);
      break;
    }
    case "content-manager": {
      for (let i = 0; i < 3; i += 1) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.72, 0.06),
          std(i === 1 ? accent.to : accent.hex, { metalness: 0.25, roughness: 0.35 }),
        );
        panel.position.set((i - 1) * 0.28, (1 - i) * 0.16 - 0.05, (i - 1) * 0.28);
        panel.rotation.set(-0.35, (i - 1) * 0.42, 0.06 * (i - 1));
        addFloater(panel, 0.6, i * 1.1);
        group.add(panel);
      }
      const pen = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 1.15, 6),
        std(accent.to, { metalness: 0.5, roughness: 0.2 }),
      );
      pen.position.set(0.92, 0.35, 0.55);
      pen.rotation.z = -0.85;
      pen.rotation.x = 0.2;
      addFloater(pen, 0.9, 2.1);
      group.add(pen);
      group.add(makeParticles(accent.to, 55, 2));
      break;
    }
    case "graphic-designer": {
      const orb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.58, 1),
        std(accent.hex, { metalness: 0.35, roughness: 0.25, flatShading: true }),
      );
      orb.position.set(-0.5, 0.34, 0.25);
      addFloater(orb, 0.7, 0);
      group.add(orb);
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.68, 0.68),
        std(accent.to, { metalness: 0.4, roughness: 0.25, flatShading: true }),
      );
      cube.position.set(0.54, -0.12, -0.12);
      cube.rotation.set(0.5, 0.6, 0.2);
      addFloater(cube, 0.55, 1.4);
      group.add(cube);
      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(0.72, 0.12, 16, 72),
        std(accent.to, { metalness: 0.45, roughness: 0.25 }),
      );
      torus.position.set(-0.05, -0.3, 0.2);
      torus.rotation.set(1.05, 0.35, 0.2);
      addFloater(torus, 0.8, 2.4);
      group.add(torus);
      const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.46, 0), wire(accent.to));
      group.add(shell);
      break;
    }
  }

  group.userData.floaters = floaters;
  return group;
}

/**
 * Procedural Three.js emblem, unique per LoBot role. Theme-aware, pauses offscreen
 * and when the tab is hidden, renders a static frame for reduced motion, and
 * disposes every GPU resource on unmount.
 */
export function RoleEmblem3D({
  roleId,
  className = "h-56 w-full",
}: {
  roleId: RoleId;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const accent = ROLE_ACCENTS[roleId];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.2, 4.6);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 4, 5);
    const glow = new THREE.PointLight(new THREE.Color(accent.hex), 2.2, 12);
    glow.position.set(-2, -1, 2.5);
    scene.add(ambient, key, glow);

    const group = createEmblem(roleId, accent);
    group.rotation.set(0.22, 0.45, 0);
    scene.add(group);

    const floaters = (group.userData.floaters as Floater[]) ?? [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const applyTheme = (dark: boolean) => {
      ambient.intensity = dark ? 0.85 : 1.05;
      key.intensity = dark ? 1.7 : 1.35;
      glow.intensity = dark ? 2.4 : 1.6;
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => {
            const standard = material as THREE.MeshStandardMaterial;
            if (standard.userData?.baseColor && standard.color) {
              standard.color.set(standard.userData.baseColor as string);
              if (!dark) standard.color.multiplyScalar(0.86);
              standard.needsUpdate = true;
            }
            if (material.userData?.wire) {
              (material as THREE.MeshBasicMaterial).opacity = dark ? 0.42 : 0.28;
            }
          });
        }
        const points = obj as THREE.Points;
        if (points.isPoints) {
          (points.material as THREE.PointsMaterial).opacity = dark ? 0.8 : 0.55;
        }
      });
      if (reducedMotion) renderer.render(scene, camera);
    };

    const isDark = () => document.documentElement.classList.contains("dark");
    applyTheme(isDark());

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      if (reducedMotion) renderer.render(scene, camera);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => applyTheme(isDark()));
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let visible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(container);

    let raf = 0;
    const clock = new THREE.Clock();
    const renderFrame = (time: number) => {
      group.rotation.y = 0.45 + time * 0.36;
      group.rotation.x = 0.22 + Math.sin(time * 0.55) * 0.1;
      floaters.forEach(({ obj, base, speed, phase }) => {
        obj.position.y = base.y + Math.sin(time * speed + phase) * 0.1;
        obj.rotation.y += 0.004 * speed;
      });
      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderFrame(0);
    } else {
      const tick = () => {
        raf = window.requestAnimationFrame(tick);
        if (!visible || document.hidden) return;
        renderFrame(clock.getElapsedTime());
      };
      raf = window.requestAnimationFrame(tick);
    }

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      group.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [roleId, accent]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none relative ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 45%, ${accent.hex}2e, transparent 68%)`,
      }}
    />
  );
}
