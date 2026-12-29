"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

function ProductCore() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.x = state.clock.elapsedTime * 0.18;
    ref.current.rotation.y = state.clock.elapsedTime * 0.27;
  });
  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.6, 1]} />
        <MeshDistortMaterial
          color="#2dd4bf"
          emissive="#0f766e"
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.8}
          distort={0.35}
          speed={1.6}
        />
      </mesh>
    </Float>
  );
}

function CameraCinematic() {
  const { camera } = useThree();
  const rig = useRef({ t: 0 });
  useGSAP(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "#tecno-space-stage",
        start: "top top",
        end: "bottom top",
        scrub: 1.2,
      },
    });
    tl.to(camera.position, { x: 0, y: 0, z: 4, duration: 1 }, 0)
      .to(camera.position, { x: 3.5, y: 1.2, z: 6, duration: 1 }, 1)
      .to(camera.position, { x: -2.5, y: -0.8, z: 5, duration: 1 }, 2);
    return () => {
      tl.kill();
    };
  }, { scope: rig });
  return null;
}

export default function TecnoSpaceScene() {
  return (
    <div id="tecno-space-stage" className="relative h-[120vh] w-full overflow-hidden rounded-[2rem] border border-teal-400/20 bg-black">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 2]}>
        <color attach="background" args={["#020617"]} />
        <fog attach="fog" args={["#020617", 6, 18]} />
        <ambientLight intensity={0.4} />
        <pointLight position={[5, 5, 5]} intensity={1.2} color="#2dd4bf" />
        <pointLight position={[-5, -3, -4]} intensity={0.8} color="#a78bfa" />
        <Stars radius={80} depth={60} count={4000} factor={3} saturation={0} fade speed={0.6} />
        <ProductCore />
        <CameraCinematic />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-6 text-center">
        <p className="font-mono text-[10px] tracking-[0.3em] text-teal-200/70 uppercase">TecnoIndicator · orbital preview</p>
      </div>
    </div>
  );
}