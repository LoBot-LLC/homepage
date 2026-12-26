import Link from "next/link";
import { MagneticButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[80vh] flex-col items-center justify-center px-5 py-24 text-center">
      <p className="reading-text font-mono text-[10px] tracking-[0.4em] text-teal-300/80 uppercase">Signal lost</p>
      <p className="display-xl mt-4 bg-gradient-to-b from-teal-200 to-teal-400/10 bg-clip-text text-transparent">404</p>
      <h1 className="reading-text mt-4 text-2xl font-semibold text-[var(--ink)]">Page not found</h1>
      <p className="reading-text mt-3 max-w-md text-[0.95rem] leading-relaxed text-[var(--ink-soft)]">
        The page you are looking for doesn&apos;t exist or has moved. Let&apos;s get you back to the world.
      </p>
      <div className="mt-9">
        <MagneticButton href="/" className="!px-6 !py-3.5">
          Back to home
        </MagneticButton>
      </div>
      <Link href="/blog" className="link-underline reading-text mt-6 font-mono text-[10px] tracking-[0.2em] text-[var(--ink-mute)] uppercase">
        Or read the blog
      </Link>
    </div>
  );
}
