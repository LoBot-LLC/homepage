import Link from "next/link";
import type { CSSProperties, MouseEventHandler, ReactNode } from "react";

export function Shell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`shell ${className}`.trim()}>{children}</div>;
}

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  external?: boolean;
  variant?: "primary" | "ghost" | "quiet";
  className?: string;
  testId?: string;
  ariaLabel?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export function ActionLink({
  href,
  children,
  external = false,
  variant = "primary",
  className = "",
  testId,
  ariaLabel,
  onClick,
}: ActionLinkProps) {
  const classes = `action action--${variant} ${className}`.trim();
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} data-testid={testId} aria-label={ariaLabel} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} data-testid={testId} aria-label={ariaLabel} onClick={onClick}>
      {children}
    </Link>
  );
}

/** Kept as a small compatibility alias for existing content modules. */
export function MagneticButton(props: ActionLinkProps) {
  return <ActionLink {...props} />;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
  index,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  index?: string;
  className?: string;
}) {
  return (
    <section className={`page-hero ${className}`.trim()}>
      <Shell className="page-hero__grid">
        <div className="page-hero__copy" data-space-reveal>
          <div className="hero-kicker">
            {index ? <span className="hero-kicker__index">{index}</span> : null}
            <span>{eyebrow}</span>
            <span className="hero-kicker__line" aria-hidden="true" />
          </div>
          <h1 className="page-hero__title">{title}</h1>
          {subtitle ? <p className="page-hero__subtitle">{subtitle}</p> : null}
          {children ? <div className="page-hero__actions">{children}</div> : null}
        </div>
        <div className="page-hero__signal" aria-hidden="true">
          <span className="signal-orbit signal-orbit--one" />
          <span className="signal-orbit signal-orbit--two" />
          <span className="signal-core" />
          <span className="signal-label">LOBOT / DEEP ORBIT</span>
        </div>
      </Shell>
    </section>
  );
}

export function Section({
  children,
  id,
  className = "",
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`page-section ${className}`.trim()}>
      <Shell>{children}</Shell>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  subtitle,
  index,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  index?: string;
  align?: "left" | "center";
}) {
  return (
    <header className={`section-head section-head--${align}`.trim()} data-space-reveal>
      <div className="section-head__meta">
        {index ? <span>{index}</span> : null}
        {eyebrow ? <span>{eyebrow}</span> : null}
      </div>
      <h2>{title}</h2>
      {subtitle ? <p>{subtitle}</p> : null}
    </header>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={className} data-space-reveal style={{ "--reveal-delay": `${delay}s` } as CSSProperties}>
      {children}
    </div>
  );
}

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`chip ${className}`.trim()}>{children}</span>;
}

export function NumberBadge({ n }: { n: number }) {
  return <span className="number-badge" aria-hidden="true">{String(n).padStart(2, "0")}</span>;
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  return (
    <div className="marquee" aria-label="Technology ecosystem">
      <div className="marquee__track">
        {[...items, ...items].map((item, index) => (
          <span key={`${item}-${index}`}><span aria-hidden="true">✦</span>{item}</span>
        ))}
      </div>
    </div>
  );
}
