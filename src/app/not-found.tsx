import Link from "next/link";
import { NotFoundScene } from "@/components/three/NotFoundScene";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-4 py-24 text-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-85 dark:opacity-95">
        <NotFoundScene className="h-full w-full" />
      </div>
      <div className="card relative max-w-md overflow-hidden p-10 shadow-[0_28px_70px_-32px_rgba(20,184,166,0.5)] ring-1 ring-white/40 dark:ring-white/5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full bg-brand-400/20 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/70 to-transparent"
        />
        <p className="text-gradient text-glow relative text-7xl font-extrabold tracking-tight sm:text-8xl">404</p>
        <h1 className="relative mt-4 text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
        <p className="relative mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          The page you are looking for doesn&apos;t exist or has moved.
        </p>
        <Link href="/" className="btn-primary relative mt-8">Back to home</Link>
      </div>
    </div>
  );
}
