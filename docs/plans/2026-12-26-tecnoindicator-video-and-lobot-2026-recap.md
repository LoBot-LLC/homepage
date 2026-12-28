# Plan — TecnoIndicator launch video + "LoBot 2026 Recap"

Date: 2026-12-26

## Goal

Put the official TecnoIndicator launch video on the product page and ship the "LoBot 2026 Recap"
article with its embedded recap video — both in all three locales (`en`, `es`, `vi`).

## Work

- **Copy** — `src/i18n/en.ts`, `es.ts`, `vi.ts`: a new `product.launchVideo` block
  (`title`, `description`, `label`); the recap post body carries its own `__VIDEO__:` block per locale.
- **Product video section** — `src/components/pages/ProductContent.tsx`: a chapter between the
  illustrative `ScenarioChart` dashboard (`</PageHero>`) and the "Core problem" chapter. It reuses
  `Section`, `SectionHead` (`index="00"`) and `Reveal`, and the rounded `aspect-video` frame with the
  product's teal-tinted edge (`rounded-[1.8rem] border-teal-400/20 bg-black`) so the footage is the
  single focal element.
- **Blog video renderer** — `src/components/pages/BlogContent.tsx`: the `__VIDEO__:` marker renders
  inside a `<figure className="my-10">` with a `rounded-2xl border border-[var(--edge)] bg-black`
  frame and the same mono uppercase caption style as `__IMAGE__:`.
- **Seed post** — `src/lib/blog.ts`: `lobot-2026-recap` (cover image, embedded recap video,
  `__CAREERS_CTA__` last, no `references`).
- **Media** — `public/video/blog/official tecnoindicator launch.mp4`,
  `public/video/blog/lobot 2026 recap.mp4`.
- **Accessibility** — Modern Web Guidance `lazy-load-video-and-audio`: `controls`, `playsInline`,
  `preload="metadata"`, explicit `width`/`height`, `aria-label`, and `loading="lazy"` on the
  below-the-fold product video; a progressive-enhancement `<source type="video/mp4">` and no
  autoplay with sound.

## Verification

- `npm test` — the `ui-regressions.test.mjs` guards assert the launch video sits between the
  dashboard hero and the Core problem chapter with `product.launchVideo` copy in all three locales,
  and that the recap seed post has its cover, embedded video, `__CAREERS_CTA__` last, no
  `references`, and ≥25 body blocks / ≥1300 words in each locale.
- `npm run typecheck`, `npm run lint`, `npm run build`.
