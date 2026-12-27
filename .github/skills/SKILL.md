---
name: project-skills
description: Index of the reusable skills kept in this repository. Each directory holds a SKILL.md (the procedure) plus the PLAN that produced it. Skills are imported from https://www.skills.sh, adapted to this codebase, used for the task, and kept here so later tasks reuse them.
---

> `readability-over-3d/` keeps body copy legible over the WebGL hero (scrims, tokens,
> `.text-gradient` cascade contract). `seo/` adds per-route titles, descriptions, canonicals,
> social cards, JSON-LD, sitemap and robots for the Next.js 16 App Router.

# Skills in this repository

| Skill | Source | Use when |
| --- | --- | --- |
| `readability-over-3d/SKILL.md` | adapted from `addyosmani/web-quality-skills` (accessibility) + in-repo work | text over canvas/3D, contrast, display gradients, scrim layers |
| `seo/SKILL.md` | imported from `addyosmani/web-quality-skills → skills/seo` (MIT) + `coreyhaines31/marketingskills → seo-audit` | meta tags, canonicals, OG/Twitter cards, JSON-LD, sitemap, robots, crawl audits |

Discovery: `vercel-labs/skills/find-skills` (search https://www.skills.sh for a task, fetch the
`SKILL.md`, adapt it, then record it here).

## SEO quick reference (full detail in `seo/SKILL.md`)

```
crawl:    app/robots.ts  → allow public routes, disallow /api/, absolute Sitemap URL
index:    app/sitemap.ts → every canonical route + every article (DB with seed fallback)
per page: generateMetadata() → pageMetadata(key) from src/lib/seo.ts
          title (templated "%s | LoBot LLC"), description, absolute canonical,
          openGraph (BASE_OPEN_GRAPH spread), twitter summary_large_image, robots
social:   app/**/opengraph-image.tsx → 1200×630 card from src/lib/og.tsx
schema:   <JsonLd data={...}/> → Organization + WebSite (root), WebPage/BreadcrumbList,
          Product (flagship), BlogPosting (articles)
never:    next/head · hand-written <title> · both metadata and generateMetadata in one
          segment · openGraph.images alongside an opengraph-image file · invented
          hreflang alternates for client-side language switching
verify:   npm run test:seo && curl -s <route> | grep -E 'canonical|og:|twitter:|ld\+json'
```

## Working agreement (all skills)

1. Web-search and fetch the authoritative docs **before** editing.
2. Write/adjust the plan (`PLAN*.md`) before code.
3. Change source, then verify with the repo's own guards — never with eyeballing alone.
4. Re-run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, then smoke-test the
   production server before pushing.
5. Report what is verified locally and what still needs external validation (rankings, Rich
   Results, Lighthouse on real hardware).
