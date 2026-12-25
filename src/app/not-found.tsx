import Link from "next/link";
import { HeroOrbScene } from "@/components/three/HeroOrbScene";

export default function NotFound() {
  return (
    <div className="hero-canvas relative flex min-h-[68vh] flex-col items-center justify-center overflow-hidden px-4 py-24 text-center">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <HeroOrbScene variant="blog" className="h-full w-full" />
      </div>
      <div className="card relative z-10 max-w-md p-10" data-gsap="scale-in">
        <p className="text-gradient text-7xl font-extrabold">404</p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The page you are looking for doesn&apos;t exist or has moved.
        </p>
        <Link href="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </div>
  );
}
