import type { Metadata } from "next";

/**
 * Single source of truth for search/social metadata across the App Router.
 *
 * Imported by the root layout, every route's `metadata`/`generateMetadata`,
 * `app/sitemap.ts`, `app/robots.ts`, the JSON-LD builders and the OG cards.
 *
 * IMPORTANT: this module intentionally has **no imports** (the `next` import above is
 * type-only and erased), so plain `node --experimental-strip-types` can load it from
 * `scripts/seo.test.mjs` and unit-test the registry without a bundler or alias resolver.
 * Keep it dependency-free — put runtime-only work in `src/lib/og.tsx`.
 */

/* -------------------------------------------------------------------------- */
/* Brand + canonical origin                                                    */
/* -------------------------------------------------------------------------- */

export const SITE_NAME = "LoBot LLC";
export const COMPANY_EMAIL = "lobotllc@atomicmail.io";
export const GITHUB_ORG = "https://github.com/LoBot-LLC";
export const LINKEDIN_URL = "https://www.linkedin.com/company/lobot-llc";
export const TECNO_URL = "https://tecnoindicator.vercel.app/";
export const TECNO_LAUNCH_URL = "https://tecnoindicator-lobot.vercel.app";
export const TECNO_GITHUB = "https://github.com/LoBot-LLC/TecnoIndicator";

/** Production origin used when `NEXT_PUBLIC_SITE_URL` is unset or invalid. */
export const FALLBACK_SITE_URL = "https://lobotllc.vercel.app";

/**
 * Normalise a configured origin: strip trailing slashes, reject non-http(s) values.
 * Never throws — a bad env var must not break the build.
 */
export function normalizeSiteUrl(raw?: string | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return FALLBACK_SITE_URL;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return FALLBACK_SITE_URL;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** Absolute URL for a site path (`""`/`"/"` → origin + `/`). */
export function absoluteUrl(path = "/"): string {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return normalised === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalised}`;
}

/* -------------------------------------------------------------------------- */
/* Route registry                                                              */
/* -------------------------------------------------------------------------- */

export type SeoRouteKey = "home" | "about" | "blog" | "careers" | "policy" | "product";

export type RouteSeo = {
  /** Path on this site; also the canonical path. No trailing slash. */
  path: string;
  /** `<title>` value. Templated with the brand suffix unless `absoluteTitle` is set. */
  title: string;
  /** Skip the `%s | LoBot LLC` template (used for the home page). */
  absoluteTitle?: boolean;
  /** `<meta name="description">`, also reused for og/twitter descriptions. */
  description: string;
  /** Alt text for the generated OpenGraph card. */
  ogAlt: string;
  /** Sitemap metadata. `lastModified` is the date the page's metadata/content changed. */
  lastModified: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
};

/**
 * Every indexable route on the site. Registering a route here is what makes it
 * sitemap-visible and gives it canonical/OG/Twitter coverage through `pageMetadata()`.
 */
export const ROUTE_SEO: Record<SeoRouteKey, RouteSeo> = {
  home: {
    path: "/",
    title: "LoBot LLC — AI-native business & logistics solutions",
    absoluteTitle: true,
    description:
      "LoBot LLC builds AI-native business and logistics software. TecnoIndicator turns public energy data into ten-year oil, power and water forecasts.",
    ogAlt: "LoBot LLC — AI-native business and logistics solutions",
    lastModified: "2026-12-25",
    changeFrequency: "weekly",
    priority: 1,
  },
  about: {
    path: "/about",
    title: "About LoBot LLC: mission, values & team",
    description:
      "Meet LoBot LLC: an AI-native startup building open-source logistics and business tools, and the team behind LoBot TecnoIndicator.",
    ogAlt: "About LoBot LLC — mission, values and the team",
    lastModified: "2026-12-25",
    changeFrequency: "monthly",
    priority: 0.7,
  },
  blog: {
    path: "/blog",
    title: "Blog: product news, engineering & AI stories",
    description:
      "Product launches, engineering notes and AI research from the LoBot LLC team, plus release updates for LoBot TecnoIndicator.",
    ogAlt: "LoBot LLC blog — product news and engineering stories",
    lastModified: "2026-12-25",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  careers: {
    path: "/careers",
    title: "Careers: build future-ready logistics tools",
    description:
      "Open roles at LoBot LLC. Join a small, AI-native, remote-friendly team building open-source decision tools for global logistics.",
    ogAlt: "Careers at LoBot LLC",
    lastModified: "2026-12-25",
    changeFrequency: "weekly",
    priority: 0.8,
  },
  policy: {
    path: "/policy",
    title: "Company policy: privacy, security & terms",
    description:
      "How LoBot LLC handles privacy, security, cookies, data retention and open-source licensing across its products and this website.",
    ogAlt: "LoBot LLC company policy — privacy, security and terms",
    lastModified: "2026-12-25",
    changeFrequency: "monthly",
    priority: 0.5,
  },
  product: {
    path: "/products/tecnoindicator",
    title: "TecnoIndicator: 10-year energy price forecasts",
    description:
      "Real-time 10-year forecasts for global oil, electricity and water prices, with scenario bands, AI strategies, alerts and one-click exports.",
    ogAlt: "LoBot TecnoIndicator — ten-year energy price forecasts",
    lastModified: "2026-12-25",
    changeFrequency: "weekly",
    priority: 0.9,
  },
};

/** Route keys that appear in `sitemap.xml` (everything indexable; redirects excluded). */
export const SITEMAP_ROUTE_KEYS: SeoRouteKey[] = ["home", "product", "about", "careers", "policy", "blog"];

/* -------------------------------------------------------------------------- */
/* Metadata factory                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Shared OpenGraph fields. Metadata merging is **shallow**, so a page that sets
 * `openGraph` replaces the parent object entirely; every page-level object must
 * spread these back in (that is what `pageMetadata()` does).
 */
export const BASE_OPEN_GRAPH: {
  siteName: string;
  locale: string;
  alternateLocale: string[];
} = {
  siteName: SITE_NAME,
  locale: "en_US",
  // The site translates in place (client-side language switch) instead of using
  // per-language URLs, so this documents the translations without inventing
  // dead `hreflang` alternates.
  alternateLocale: ["es_ES", "vi_VN"],
};

export const ROBOTS_INDEXABLE: NonNullable<Metadata["robots"]> = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export const ROBOTS_NOINDEX: NonNullable<Metadata["robots"]> = {
  index: false,
  follow: false,
  googleBot: { index: false, follow: false },
};

/** Title suffix applied by `layout.tsx` (`title.template`). */
export const TITLE_TEMPLATE_SUFFIX = ` | ${SITE_NAME}`;

/** Titles longer than this (suffix included) drop the brand suffix instead of being cut. */
export const MAX_TITLE_LENGTH = 62;

/** Meta descriptions are clipped at a word boundary; Google truncates ~160 chars. */
export const MAX_DESCRIPTION_LENGTH = 158;

export function clampDescription(text: string, max = MAX_DESCRIPTION_LENGTH): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s,;:.\-–—]+$/, "")}…`;
}

export type MetaOverrides = {
  title?: string;
  description?: string;
  /** Canonical path; defaults to the registry path (used by `/blog/[slug]`). */
  path?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
};

/**
 * Build a complete, consistent metadata object for a route.
 *
 * Deliberately does **not** set `openGraph.images`: the per-route
 * `opengraph-image.tsx` file convention provides the card and an explicit
 * `images` value would override (and de-optimise) it.
 */
export function pageMetadata(key: SeoRouteKey, overrides: MetaOverrides = {}): Metadata {
  const route = ROUTE_SEO[key];
  const path = overrides.path ?? route.path;
  const title = overrides.title ?? route.title;
  const description = clampDescription(overrides.description ?? route.description);
  const type = overrides.type ?? "website";
  const noIndex = overrides.noIndex ?? false;
  // Keep title links under ~60 chars: use the brand template when it fits,
  // otherwise emit the page title alone (never truncate a headline mid-phrase).
  const absoluteTitle =
    overrides.absoluteTitle ??
    route.absoluteTitle ??
    title.length + TITLE_TEMPLATE_SUFFIX.length > MAX_TITLE_LENGTH;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      ...BASE_OPEN_GRAPH,
      type,
      title,
      description,
      url: absoluteUrl(path),
      ...(type === "article"
        ? {
            publishedTime: overrides.publishedTime,
            modifiedTime: overrides.modifiedTime ?? overrides.publishedTime,
            authors: overrides.authors,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: noIndex ? ROBOTS_NOINDEX : ROBOTS_INDEXABLE,
  };
}

/* -------------------------------------------------------------------------- */
/* Sitemap + robots data                                                       */
/* -------------------------------------------------------------------------- */

export type SitemapEntry = {
  url: string;
  lastModified: string;
  changeFrequency: RouteSeo["changeFrequency"];
  priority: number;
};

/** Static (non-article) sitemap entries. Articles are appended by `app/sitemap.ts`. */
export function sitemapEntries(): SitemapEntry[] {
  return SITEMAP_ROUTE_KEYS.map((key) => {
    const route = ROUTE_SEO[key];
    return {
      url: absoluteUrl(route.path),
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    };
  });
}

/** Crawlers we explicitly welcome. Each is allowed on purpose (see robots.ts). */
export const ALLOWED_CRAWLERS = [
  "*",
  "Googlebot",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Google-Extended",
  "facebookexternalhit",
  "Twitterbot",
  "LinkedInBot",
] as const;

/** Paths that must never be crawled (JSON APIs, no user-facing value). */
export const ROBOTS_DISALLOW = ["/api/"] as const;

/* -------------------------------------------------------------------------- */
/* Structured data (JSON-LD)                                                   */
/* -------------------------------------------------------------------------- */

export type JsonLdNode = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

export function organizationSchema(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    legalName: SITE_NAME,
    url: absoluteUrl("/"),
    description: ROUTE_SEO.home.description,
    email: COMPANY_EMAIL,
    sameAs: [GITHUB_ORG, LINKEDIN_URL],
    knowsAbout: ["energy price forecasting", "logistics software", "artificial intelligence", "open source software"],
    brand: { "@type": "Brand", name: SITE_NAME },
  };
}

export function websiteSchema(): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: "en",
    publisher: { "@id": ORGANIZATION_ID },
    description: ROUTE_SEO.home.description,
  };
}

export function webPageSchema(key: SeoRouteKey): JsonLdNode {
  const route = ROUTE_SEO[key];
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(route.path)}#webpage`,
    url: absoluteUrl(route.path),
    name: route.title,
    description: route.description,
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en",
  };
}

export function productSchema(): JsonLdNode {
  const route = ROUTE_SEO.product;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absoluteUrl(route.path)}#product`,
    name: "LoBot TecnoIndicator",
    description: route.description,
    url: absoluteUrl(route.path),
    brand: { "@type": "Brand", name: SITE_NAME },
    category: "Business intelligence software",
    manufacturer: { "@id": ORGANIZATION_ID },
    sameAs: [TECNO_GITHUB],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: TECNO_URL,
    },
  };
}

export function blogPostingSchema(post: {
  slug: string;
  author: string;
  publishedAt: string;
  translations: { en: { title: string; excerpt: string } };
}): JsonLdNode {
  const t = post.translations.en;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${absoluteUrl(`/blog/${post.slug}`)}#article`,
    headline: t.title,
    description: t.excerpt,
    url: absoluteUrl(`/blog/${post.slug}`),
    datePublished: post.publishedAt,
    dateModified: post.publishedAt,
    inLanguage: "en",
    author: { "@type": "Organization", name: post.author, url: absoluteUrl("/about") },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: { "@id": `${absoluteUrl(`/blog/${post.slug}`)}#webpage` },
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]): JsonLdNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
