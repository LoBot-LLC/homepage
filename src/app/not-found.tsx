import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[72vh] flex-col items-center justify-center px-4 py-24 text-center">
      <div className="monolith hud-corners max-w-lg p-12" data-gsap="scale-in">
        <p className="font-mono text-xs font-bold tracking-[0.28em] text-teal-600 uppercase dark:text-teal-300">
          SIGNAL // LOST
        </p>
        <p className="text-gradient mt-3 font-mono text-8xl font-black">404</p>
        <h1 className="mt-4 text-3xl font-black text-slate-900 dark:text-white">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-teal-50/75">
          The page you are looking for doesn&apos;t exist or has moved outside this coordinate.
        </p>
        <Link href="/" className="btn-primary mt-8">Back to home</Link>
      </div>
    </div>
  );
}
