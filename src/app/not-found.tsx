import { ArrowRight, LoBotMark } from "@/components/Icons";
import { ActionLink } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="not-found shell">
      <LoBotMark className="h-16 w-16 mx-auto accent" />
      <p className="not-found__code">404</p>
      <h1>Signal lost in deep orbit</h1>
      <p>The page you are looking for doesn&apos;t exist or has moved. Let&apos;s get you back to the world.</p>
      <div className="not-found__actions"><ActionLink href="/">Back to home<ArrowRight className="h-4 w-4" /></ActionLink><ActionLink href="/blog" variant="ghost">Read the blog</ActionLink></div>
    </section>
  );
}
