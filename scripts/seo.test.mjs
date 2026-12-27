/**
 * SEO + metadata guards.
 *
 *   npm run test:seo     (also part of `npm test`)
 *
 * Why these exist: metadata is the least visible surface in the app and the
 * easiest to break silently — a page that forgets `pageMetadata()` loses its
 * canonical, a page-level `openGraph` object silently drops `siteName`, and an
 * `openGraph.images` entry silently disables the generated card. None of that
 * shows up in a unit test of a component, so these guards assert the contract:
 *
 *   - every indexable route is registered once and gets a unique, correctly
 *     sized title and description plus an absolute canonical;
 *   - social metadata keeps the shared OpenGraph base (shallow-merge trap) and
 *     never overrides the file-based `opengraph-image`;
 *   - crawl surface (`robots.ts`, `sitemap.ts`) is generated from the registry;
 *   - structured data is absolute, typed and escape-safe.
 *
 * Pure functions are imported from `src/lib/seo.ts` (dependency-free on purpose);
 * everything else is asserted against the shipped source.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  ALLOWED_CRAWLERS,
  BASE_OPEN_GRAPH,
  MAX_DESCRIPTION_LENGTH,
  ROUTE_SEO,
  ROBOTS_DISALLOW,
  SITE_NAME,
  SITE_URL,
  SITEMAP_ROUTE_KEYS,
  TITLE_TEMPLATE_SUFFIX,
  absoluteUrl,
  blogPostingSchema,
  breadcrumbSchema,
  clampDescription,
  normalizeSiteUrl,
  organizationSchema,
  pageMetadata,
  productSchema,
  sitemapEntries,
  webPageSchema,
  websiteSchema,
} from "../src/lib/seo.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const has = (path) => existsSync(new URL(`../${path}`, import.meta.url));

const layout = read("src/app/layout.tsx");
const sitemapSource = read("src/app/sitemap.ts");
const robotsSource = read("src/app/robots.ts");
const ogSource = read("src/lib/og.tsx");
const jsonLdSource = read("src/components/seo/JsonLd.tsx");
const siteSource = read("src/lib/site.ts");
const productsIndex = read("src/app/products/page.tsx");

const ROUTE_FILES = {
  home: "src/app/page.tsx",
  about: "src/app/about/page.tsx",
  blog: "src/app/blog/page.tsx",
  careers: "src/app/careers/page.tsx",
  policy: "src/app/policy/page.tsx",
  product: "src/app/products/tecnoindicator/page.tsx",
};

const OG_FILES = {
  home: "src/app/opengraph-image.tsx",
  about: "src/app/about/opengraph-image.tsx",
  blog: "src/app/blog/opengraph-image.tsx",
  careers: "src/app/careers/opengraph-image.tsx",
  policy: "src/app/policy/opengraph-image.tsx",
  product: "src/app/products/tecnoindicator/opengraph-image.tsx",
};

const keys = Object.keys(ROUTE_SEO);

/** A representative article, shaped like a `PublicPost` from the seed/DB. */
const POST = {
  slug: "lobot-tecnoindicator-v1-0-official-launch",
  author: "LoBot LLC Team",
  publishedAt: "2026-12-04",
  translations: {
    en: {
      title: "LoBot TecnoIndicator version 1.0 is here",
      excerpt:
        "LoBot officially launches LoBot TecnoIndicator version 1.0: a browser-based studio for ten-year oil, electricity and water forecasts, with scenario bands, AI strategies, alerts and exports.",
    },
  },
};

/* ------------------------------------------------------------------ *
 *  Registry
 * ------------------------------------------------------------------ */

test("registry: the six indexable routes are registered", () => {
  assert.deepEqual(keys.sort(), ["about", "blog", "careers", "home", "policy", "product"]);
});

test("registry: paths are unique, lowercase and canonical (no trailing slash)", () => {
  const paths = keys.map((key) => ROUTE_SEO[key].path);
  assert.equal(new Set(paths).size, paths.length, "duplicate path in ROUTE_SEO");
  for (const path of paths) {
    assert.ok(path.startsWith("/"), `${path} must be root-relative`);
    assert.equal(path, path.toLowerCase(), `${path} must be lowercase`);
    assert.ok(!path.includes("?") && !path.includes("#"), `${path} must not carry params`);
    if (path !== "/") assert.ok(!path.endsWith("/"), `${path} must not end with a slash`);
  }
  assert.equal(ROUTE_SEO.home.path, "/");
});

test("registry: titles are unique, descriptive and fit the template budget", () => {
  const titles = keys.map((key) => ROUTE_SEO[key].title);
  assert.equal(new Set(titles).size, titles.length, "duplicate <title> across routes");
  for (const key of keys) {
    const route = ROUTE_SEO[key];
    assert.ok(route.title.length >= 20, `${key}: title too short`);
    assert.ok(!/^(home|page|untitled)$/i.test(route.title), `${key}: generic title`);
    if (!route.absoluteTitle) {
      const total = route.title.length + TITLE_TEMPLATE_SUFFIX.length;
      assert.ok(total <= 62, `${key}: "${route.title}${TITLE_TEMPLATE_SUFFIX}" is ${total} chars`);
    }
  }
});

test("registry: descriptions are unique and within the snippet window", () => {
  const descriptions = keys.map((key) => ROUTE_SEO[key].description);
  assert.equal(new Set(descriptions).size, descriptions.length, "duplicate meta description");
  for (const key of keys) {
    const { description, title } = ROUTE_SEO[key];
    assert.ok(description.length >= 120, `${key}: description is only ${description.length} chars`);
    assert.ok(
      description.length <= MAX_DESCRIPTION_LENGTH,
      `${key}: description is ${description.length} chars (> ${MAX_DESCRIPTION_LENGTH})`,
    );
    assert.notEqual(description.trim(), title.trim(), `${key}: description repeats the title`);
  }
});

test("registry: every route carries sitemap metadata", () => {
  for (const key of keys) {
    const route = ROUTE_SEO[key];
    assert.match(route.lastModified, /^\d{4}-\d{2}-\d{2}$/, `${key}: lastModified must be ISO date`);
    assert.ok(route.priority > 0 && route.priority <= 1, `${key}: priority out of range`);
    assert.ok(
      ["daily", "weekly", "monthly", "yearly"].includes(route.changeFrequency),
      `${key}: bad changeFrequency`,
    );
    assert.ok(route.ogAlt.length >= 15, `${key}: og:image:alt too short`);
  }
});

/* ------------------------------------------------------------------ *
 *  URL helpers
 * ------------------------------------------------------------------ */

test("absoluteUrl: joins paths onto the canonical origin", () => {
  assert.equal(absoluteUrl("/"), `${SITE_URL}/`);
  assert.equal(absoluteUrl("/about"), `${SITE_URL}/about`);
  assert.equal(absoluteUrl("blog"), `${SITE_URL}/blog`);
  assert.match(absoluteUrl("/blog/post"), /^https?:\/\//);
});

test("normalizeSiteUrl: trims slashes, rejects junk and non-http(s) values", () => {
  assert.equal(normalizeSiteUrl("https://example.com/"), "https://example.com");
  assert.equal(normalizeSiteUrl("https://example.com///"), "https://example.com");
  assert.equal(normalizeSiteUrl("http://localhost:3000"), "http://localhost:3000");
  assert.equal(normalizeSiteUrl(""), "https://lobotllc.vercel.app");
  assert.equal(normalizeSiteUrl(undefined), "https://lobotllc.vercel.app");
  assert.equal(normalizeSiteUrl("not a url"), "https://lobotllc.vercel.app");
  assert.equal(normalizeSiteUrl("ftp://example.com"), "https://lobotllc.vercel.app");
});

/* ------------------------------------------------------------------ *
 *  pageMetadata — the factory every route must use
 * ------------------------------------------------------------------ */

test("pageMetadata: every route gets an absolute, self-referencing canonical", () => {
  for (const key of keys) {
    const meta = pageMetadata(key);
    const canonical = meta.alternates.canonical;
    assert.match(canonical, /^https?:\/\//, `${key}: canonical must be absolute`);
    assert.equal(canonical, absoluteUrl(ROUTE_SEO[key].path), `${key}: canonical must be the route path`);
  }
});

test("pageMetadata: OpenGraph keeps the shared base (shallow-merge guard)", () => {
  for (const key of keys) {
    const og = pageMetadata(key).openGraph;
    assert.equal(og.siteName, BASE_OPEN_GRAPH.siteName, `${key}: siteName dropped`);
    assert.equal(og.locale, BASE_OPEN_GRAPH.locale, `${key}: locale dropped`);
    assert.deepEqual(og.alternateLocale, BASE_OPEN_GRAPH.alternateLocale, `${key}: alternateLocale dropped`);
    assert.equal(og.url, absoluteUrl(ROUTE_SEO[key].path), `${key}: og:url must be canonical`);
    assert.equal(og.title, ROUTE_SEO[key].title);
  }
});

test("pageMetadata: titles are templated by the layout unless absolute", () => {
  assert.deepEqual(pageMetadata("about").title, ROUTE_SEO.about.title);
  assert.deepEqual(pageMetadata("home").title, { absolute: ROUTE_SEO.home.title });
  assert.equal(layout.includes('template: `%s | ${SITE_NAME}`'), true);
});

test("pageMetadata: Twitter card is summary_large_image with real copy", () => {
  for (const key of keys) {
    const twitter = pageMetadata(key).twitter;
    assert.equal(twitter.card, "summary_large_image", `${key}: card type`);
    assert.equal(twitter.title, ROUTE_SEO[key].title);
    assert.equal(twitter.description, ROUTE_SEO[key].description);
  }
});

test("pageMetadata: never sets openGraph.images (the file convention owns the card)", () => {
  for (const key of keys) {
    const og = pageMetadata(key).openGraph;
    assert.equal("images" in og, false, `${key}: explicit images would override opengraph-image.tsx`);
  }
  const article = pageMetadata("blog", { type: "article", path: "/blog/x" });
  assert.equal("images" in article.openGraph, false);
});

test("pageMetadata: robots are indexable with large image previews", () => {
  for (const key of keys) {
    const robots = pageMetadata(key).robots;
    assert.equal(robots.index, true);
    assert.equal(robots.follow, true);
    assert.equal(robots.googleBot["max-image-preview"], "large");
  }
});

test("pageMetadata: noIndex flips every directive off", () => {
  const meta = pageMetadata("blog", { noIndex: true });
  assert.equal(meta.robots.index, false);
  assert.equal(meta.robots.follow, false);
  assert.equal(meta.robots.googleBot.index, false);
});

test("pageMetadata: article overrides produce OpenGraph article data", () => {
  const meta = pageMetadata("blog", {
    title: POST.translations.en.title,
    description: POST.translations.en.excerpt,
    path: `/blog/${POST.slug}`,
    type: "article",
    publishedTime: POST.publishedAt,
    authors: [POST.author],
  });
  assert.equal(meta.openGraph.type, "article");
  assert.equal(meta.openGraph.publishedTime, POST.publishedAt);
  assert.equal(meta.openGraph.modifiedTime, POST.publishedAt);
  assert.deepEqual(meta.openGraph.authors, [POST.author]);
  assert.equal(meta.alternates.canonical, absoluteUrl(`/blog/${POST.slug}`));
  assert.ok(meta.description.length <= MAX_DESCRIPTION_LENGTH, "article description must be clipped");
});

test("pageMetadata: over-long article titles drop the brand suffix instead of truncating", () => {
  const long = "A".repeat(60);
  const meta = pageMetadata("blog", { title: long, path: "/blog/x" });
  assert.deepEqual(meta.title, { absolute: long });
  // A title that fits keeps the template so the brand is still appended.
  assert.deepEqual(pageMetadata("blog", { title: "Short title", path: "/blog/x" }).title, "Short title");
});

test("clampDescription: whitespace is normalised and long text is clipped at a word boundary", () => {
  assert.equal(clampDescription("  two   spaces "), "two spaces");
  const long = `${"forecast ".repeat(40)}end`;
  const clipped = clampDescription(long);
  assert.ok(clipped.length <= MAX_DESCRIPTION_LENGTH, `clipped length ${clipped.length}`);
  assert.ok(clipped.endsWith("…"), "clipped text should be marked with an ellipsis");
  assert.ok(!clipped.includes("forecas…"), "must not cut mid-word");
  assert.equal(clampDescription("short", 20), "short");
});

/* ------------------------------------------------------------------ *
 *  Crawl surface
 * ------------------------------------------------------------------ */

test("sitemapEntries: every sitemap route is listed as an absolute canonical URL", () => {
  const entries = sitemapEntries();
  assert.equal(entries.length, SITEMAP_ROUTE_KEYS.length);
  const urls = entries.map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length, "duplicate sitemap URL");
  for (const key of SITEMAP_ROUTE_KEYS) {
    assert.ok(urls.includes(absoluteUrl(ROUTE_SEO[key].path)), `${key} missing from sitemap`);
  }
  for (const entry of entries) assert.match(entry.url, /^https?:\/\//);
});

test("sitemapEntries: the redirecting /products index is excluded", () => {
  assert.ok(!sitemapEntries().some((entry) => entry.url.endsWith("/products")));
  assert.ok(sitemapEntries().some((entry) => entry.url.endsWith("/products/tecnoindicator")));
});

test("app/sitemap.ts: generated from the registry plus live articles", () => {
  assert.match(sitemapSource, /from "@\/lib\/seo"/);
  assert.match(sitemapSource, /sitemapEntries\(\)/);
  assert.match(sitemapSource, /listPosts\(\)/, "articles must come from the blog source of truth");
  assert.match(sitemapSource, /absoluteUrl\(`\/blog\/\$\{post\.slug\}`\)/);
  assert.equal(has("public/sitemap.xml"), false, "public/sitemap.xml must not shadow app/sitemap.ts");
});

test("app/robots.ts: allows public pages, blocks /api/, advertises the sitemap", () => {
  assert.match(robotsSource, /ALLOWED_CRAWLERS/);
  assert.match(robotsSource, /sitemap: absoluteUrl\("\/sitemap\.xml"\)/);
  assert.equal(has("public/robots.txt"), false, "public/robots.txt must not shadow app/robots.ts");
  assert.ok(ALLOWED_CRAWLERS.includes("*"));
  assert.ok(ALLOWED_CRAWLERS.includes("Googlebot"));
  assert.deepEqual([...ROBOTS_DISALLOW], ["/api/"]);
  assert.ok(!ROBOTS_DISALLOW.some((path) => path.startsWith("/_next")), "_next assets must stay crawlable");
});

test("robots meta is set per page, never duplicated by the layout", () => {
  // The 404 route emits Next's own `noindex`; a layout-level `index, follow`
  // would ship two conflicting robots tags on every error page.
  assert.equal(/^\s*robots:/m.test(layout), false, "layout must not set robots");
});

/* ------------------------------------------------------------------ *
 *  Structured data
 * ------------------------------------------------------------------ */

test("JSON-LD: organization + website describe the brand with absolute ids", () => {
  const org = organizationSchema();
  const site = websiteSchema();
  assert.equal(org["@type"], "Organization");
  assert.equal(org.name, SITE_NAME);
  assert.equal(org.url, absoluteUrl("/"));
  assert.ok(org["@id"].endsWith("#organization"));
  assert.ok(org.sameAs.some((url) => url.includes("github.com/LoBot-LLC")));
  assert.ok(org.sameAs.some((url) => url.includes("linkedin.com")));
  assert.equal(site["@type"], "WebSite");
  assert.deepEqual(site.publisher, { "@id": org["@id"] });
  assert.equal(site.inLanguage, "en");
});

test("JSON-LD: web page schema points at the route's canonical URL", () => {
  for (const key of keys) {
    const page = webPageSchema(key);
    assert.equal(page["@type"], "WebPage");
    assert.equal(page.url, absoluteUrl(ROUTE_SEO[key].path));
    assert.equal(page.name, ROUTE_SEO[key].title);
    assert.equal(page.inLanguage, "en");
  }
});

test("JSON-LD: product schema uses the flagship canonical URL and a real offer", () => {
  const product = productSchema();
  assert.equal(product["@type"], "Product");
  assert.equal(product.url, absoluteUrl(ROUTE_SEO.product.path));
  assert.equal(product.offers.price, "0");
  assert.equal(product.offers.priceCurrency, "USD");
  assert.ok(product.sameAs.some((url) => url.includes("TecnoIndicator")));
});

test("JSON-LD: blog posting mirrors the article it describes", () => {
  const article = blogPostingSchema(POST);
  assert.equal(article["@type"], "BlogPosting");
  assert.equal(article.headline, POST.translations.en.title);
  assert.equal(article.url, absoluteUrl(`/blog/${POST.slug}`));
  assert.equal(article.datePublished, POST.publishedAt);
  assert.equal(article.inLanguage, "en");
});

test("JSON-LD: breadcrumbs are ordered from position 1 with absolute items", () => {
  const trail = breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: "Article", path: "/blog/article" },
  ]);
  assert.equal(trail["@type"], "BreadcrumbList");
  assert.deepEqual(
    trail.itemListElement.map((item) => item.position),
    [1, 2, 3],
  );
  for (const item of trail.itemListElement) assert.match(item.item, /^https?:\/\//);
});

test("JSON-LD: the script payload escapes '<' so content cannot break out", () => {
  assert.match(jsonLdSource, /\.replace\(\/<\/g, "\\\\u003c"\)/);
  assert.match(jsonLdSource, /type="application\/ld\+json"/);
});

/* ------------------------------------------------------------------ *
 *  Route wiring
 * ------------------------------------------------------------------ */

test("every indexable route builds its metadata through pageMetadata()", () => {
  for (const [key, file] of Object.entries(ROUTE_FILES)) {
    const source = read(file);
    assert.match(source, /pageMetadata\("/, `${file} must use the shared metadata factory`);
    assert.match(source, /export const metadata: Metadata|export async function generateMetadata/, `${file} exports no metadata`);
    assert.equal(/(^|\s)title:\s*"/m.test(source), false, `${file} hand-writes a title instead of pageMetadata()`);
    assert.match(source, new RegExp(`pageMetadata\\("${key}"`), `${file} must use the "${key}" registry entry`);
  }
});

test("the article route derives metadata and schema from the same post lookup", () => {
  const article = read("src/app/blog/[slug]/page.tsx");
  assert.match(article, /export async function generateMetadata/);
  assert.match(article, /await props\.params/);
  assert.match(article, /getPost\(slug\)/);
  assert.match(article, /type: "article"/);
  assert.match(article, /publishedTime: post\.publishedAt/);
  assert.match(article, /blogPostingSchema\(post\)/);
  assert.match(article, /notFound\(\)/, "missing posts must 404, not render a soft 404");
});

test("every route ships an OpenGraph card wired to its registry entry", () => {
  for (const [key, file] of Object.entries(OG_FILES)) {
    assert.ok(has(file), `${file} is missing`);
    const source = read(file);
    assert.match(source, /export const size/, `${file}: size export`);
    assert.match(source, /export const contentType/, `${file}: contentType export`);
    assert.match(source, /export const alt/, `${file}: alt export`);
    assert.match(source, /ogCard\(/, `${file}: must use the shared card renderer`);
    assert.match(source, new RegExp(`ROUTE_SEO\\.${key}|getPost`), `${file}: must read shared copy`);
  }
});

test("og cards are 1200x630 PNGs rendered from the shared helper", () => {
  const og = read("src/lib/og.tsx");
  assert.match(og, /export const OG_SIZE = \{ width: 1200, height: 630 \}/);
  assert.match(og, /export const OG_CONTENT_TYPE = "image\/png"/);
  assert.match(og, /ImageResponse/);
  // Articles regenerate per request: a stale card would describe another post.
  assert.match(read("src/app/blog/[slug]/opengraph-image.tsx"), /params: Promise<\{ slug: string \}>/);
});

test("no route uses next/head — App Router metadata only", () => {
  for (const file of [...Object.values(ROUTE_FILES), "src/app/blog/[slug]/page.tsx", "src/app/layout.tsx"]) {
    assert.equal(/from "next\/head"/.test(read(file)), false, `${file} imports next/head`);
  }
});

test("layout owns metadataBase, the title template and the default card", () => {
  assert.match(layout, /metadataBase: new URL\(SITE_URL\)/);
  assert.match(layout, /default: ROUTE_SEO\.home\.title/);
  assert.match(layout, /template: `%s \| \$\{SITE_NAME\}`/);
  assert.match(layout, /openGraph: \{\s*\.\.\.BASE_OPEN_GRAPH/);
  assert.match(layout, /twitter: \{\s*card: "summary_large_image"/);
  assert.match(layout, /<JsonLd data=\{\[organizationSchema\(\), websiteSchema\(\)\]\} \/>/);
});

test("/products redirects permanently (308) to the canonical product page", () => {
  assert.match(productsIndex, /permanentRedirect\("\/products\/tecnoindicator"\)/);
  assert.equal(/\bredirect\(/.test(productsIndex), false, "307 keeps no ranking signal — use permanentRedirect");
});

test("brand URLs have a single definition re-exported by lib/site", () => {
  for (const name of ["COMPANY_EMAIL", "GITHUB_ORG", "LINKEDIN_URL", "TECNO_URL", "TECNO_LAUNCH_URL", "TECNO_GITHUB"]) {
    assert.match(siteSource, new RegExp(`${name},`), `site.ts must re-export ${name}`);
  }
  assert.match(siteSource, /from "\.\/seo"/);
});

test("a favicon is shipped through the app icon convention", () => {
  assert.ok(has("src/app/icon.png"), "src/app/icon.png (favicon) is missing");
});

test("the metadata module stays isomorphic and the layout stays a Server Component", () => {
  // `src/lib/seo.ts` is imported by route metadata, sitemap, robots and the JSON-LD
  // builders, so it must not reach for browser or client-only APIs.
  for (const forbidden of ["window.", "document.", "localStorage", "next/headers"]) {
    assert.equal(read("src/lib/seo.ts").includes(forbidden), false, `seo.ts must stay isomorphic (${forbidden})`);
  }
  assert.equal(layout.includes('"use client"'), false, "layout must remain a Server Component");
  assert.ok(ogSource.includes("next/og"), "og cards must render with next/og");
});
