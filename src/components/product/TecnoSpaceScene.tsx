"use client";

import { useRef, useEffect } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { Stars, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useWorld } from "@/lib/use-world";
import { overrideMode } from "@/lib/world-mode";
import { world } from "@/lib/world";
import { WorldErrorBoundary } from "@/components/world/WorldErrorBoundary";

gsap.registerPlugin(ScrollTrigger);

function ProductCore({ mode }: { mode: "webgl" | "lite" }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    if (world.reduced) return;
    ref.current.rotation.x = state.clock.elapsedTime * 0.18;
    ref.current.rotation.y = state.clock.elapsedTime * 0.27;
  });
  return (
    <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.6}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[1.6, 1]} />
        {mode === "lite" ? (
          <meshBasicMaterial color="#2dd4bf" transparent />
        ) : (
          <MeshDistortMaterial
            color="#2dd4bf"
            emissive="#0f766e"
            emissiveIntensity={0.6}
            roughness={0.2}
            metalness={0.8}
            distort={0.35}
            speed={1.6}
          />
        )}
      </mesh>
    </Float>
  );
}

function CameraCinematic() {
  const { camera } = useThree();
  const rig = useRef({ t: 0 });
  useGSAP(() => {
    if (world.reduced) return;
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
  const { mode } = useWorld();

  // DOM fallback - deterministic starfield to avoid hydration mismatch
  const domFallback = (
    <div id="tecno-space-stage" className="relative h-[120vh] w-full overflow-hidden rounded-[2rem] border border-teal-400/20 bg-black">
      <svg
        className="absolute inset-0 pointer-events-none"
        width="100%"
        height="100%"
        style={{ overflow: "hidden" }}
      >
        {[...Array(600)].map((_, i) => {
          const hue = (i * 79 + 13) % 360;
          const size = 1 + (i % 10) * 0.2;
          const left = ((i * 97) % 10000) / 100;
          const top = ((i * 31) % 10000) / 100;
          const opacity = 0.4 + 0.3 * ((i * 37) % 100) / 100;
          return (
            <circle
              key={i}
              cx={left}
              cy={top}
              r={size}
              style={{ fill: `hsl(${hue}, 80%, 70%)`, opacity }}
            />
          );
        })}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-6 text-center">
        <p className="font-mono text-[10px] tracking-[0.3em] text-teal-200/70 uppercase">
          TecnoIndicator · orbital preview
        </p>
      </div>
    </div>
  );

  // Handle WebGL context loss with a 3s timeout (same as WorldCanvas).
  // This effect must run unconditionally: when the mode flips from the
  // server-rendered "dom" fallback to "webgl"/"lite", React compares hook
  // counts between renders and would throw if this ran only in one branch.
  useEffect(() => {
    const canvas = document.querySelector("#tecno-space-stage canvas") as HTMLCanvasElement | null;
    if (!canvas) return;

    let timer: number | null = null;
    const handleContextLost = () => {
      console.warn("[TecnoSpaceScene] WebGL context lost, starting fallback timer");
      timer = window.setTimeout(() => {
        console.info("[TecnoSpaceScene] Fallback timer expired, switching to CSS mode");
        overrideMode("dom");
        timer = null;
      }, 3000);
    };

    const handleContextRestored = () => {
      console.info("[TecnoSpaceScene] WebGL context restored");
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };

    canvas.addEventListener("webglcontextlost", handleContextLost, true);
    canvas.addEventListener("webglcontextrestored", handleContextRestored, true);

    return () => {
      canvas.removeEventListener("webglcontextlost", handleContextLost, true);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored, true);
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
  }, [mode]);

  if (mode === "dom") {
    return domFallback;
  }

  return (
    <WorldErrorBoundary fallback={domFallback}>
      <div id="tecno-space-stage" className="relative h-[120vh] w-full overflow-hidden rounded-[2rem] border border-teal-400/20 bg-black">
        <Canvas
          camera={{ position: [0, 0, 8], fov: 45 }}
          dpr={mode === "webgl" ? [1, 2] : 1}
          className="h-full w-full"
        >
          <color attach="background" args={["#020617"]} />
          <fog attach="fog" args={["#020617", 6, 18]} />
          <ambientLight intensity={0.4} />
          <pointLight position={[5, 5, 5]} intensity={1.2} color="#2dd4bf" />
          <pointLight position={[-5, -3, -4]} intensity={0.8} color="#a78bfa" />

          <Stars
            radius={80}
            depth={mode === "webgl" ? 60 : 30}
            count={mode === "webgl" ? 4000 : 600}
            factor={mode === "webgl" ? 3 : 1.5}
            saturation={0}
            fade speed={0.6}
          />

          <ProductCore mode={mode} />
          <CameraCinematic />
        </Canvas>
        <div className="pointer-events-none absolute inset-x-0 bottom-6 text-center">
          <p className="font-mono text-[10px] tracking-[0.3em] text-teal-200/70 uppercase">
            TecnoIndicator · orbital preview
          </p>
        </div>
      </div>
    </WorldErrorBoundary>
  );
}