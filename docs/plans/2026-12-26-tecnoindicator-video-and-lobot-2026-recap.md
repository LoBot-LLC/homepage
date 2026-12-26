# TecnoIndicator Launch Video + "LoBot 2026 Recap" Blog Post Implementation Plan

**Goal:** Add the "official tecnoindicator launch.mp4" video (with title + short description) between the illustrative dashboard and the "Core problem" chapter on `/products/tecnoindicator`, and publish a long trilingual "LoBot 2026 Recap" blog article with embedded video, cover image, strong final CTA, no References section, and white "Careers" + cyan "Apply now!" buttons.

**Architecture:**
- Assets already exist: `public/video/blog/official tecnoindicator launch.mp4`, `public/video/blog/lobot 2026 recap.mp4`, `public/images/blog/lobot 2026 recap.png`.
- Add a reusable `__VIDEO__:` body marker renderer in `src/components/pages/BlogContent.tsx` (sibling of existing `__IMAGE__:` / `__SUBTITLE__:` markers) that renders native `<video controls preload="metadata" loading="lazy" width={1280} height={720} playsinline>` with `<source type="video/mp4">` and an accessible label. Bodies use `__VIDEO__:/video/blog/<file>|<label>` (3-part payload: src | aria-label | optional caption).
- Add a `VideoShowcase` section in `ProductContent.tsx` between `</PageHero>` (which contains the illustrative `ScenarioChart` dashboard) and `<Chapter index={1} id="problem" label="Problem">` (Core problem). Copy lives in `product.launchVideo` in all three locales (`en`, `es`, `vi`), because `en.ts` defines the `Dict` type and a missing locale key fails typecheck.
- Add the new seed post `lobot-2026-recap` at the top of `SEED_POSTS` in `src/lib/blog.ts` (`publishedAt: "2026-12-26"`, newest-first so it becomes the featured post), author `"LoBot LLC Team"`, cover `"/images/blog/lobot 2026 recap.png"`. The existing article renderer already displays author, date and auto reading time (words/200, min 1) in every locale. Body uses `__SUBTITLE__:` sections, `__VIDEO__:` for the recap film, an explicit strong CTA section, and `__CAREERS_CTA__` as the last marker. No `references` array, so no References panel. `__CAREERS_CTA__` already renders `MagneticButton variant="ghost"` ("Careers", white ghost in dark theme) and primary cyan `MagneticButton` ("Apply now!") linking to `/careers` and `/careers#apply`.
- Fix `readingTime` in `BlogContent.tsx` to exclude `__VIDEO__:` and `__SUBTITLE__:` markers from the word count (currently only filters `__IMAGE__:`), so the reading-time estimate is accurate.
- Add `.github/skills/SKILL.md` documenting the fetched skill `anthropics/skills/frontend-design` (from skills.sh) plus the local skills used (modern-web-guidance, writing-plans), and `skills-lock.json` entry if applicable.

**Tech Stack:** Next.js 16.4.5 (App Router), React 19.2.6, TypeScript, Tailwind CSS 4, `node --test` with native type stripping.

**Spec:** User request, 2026-12-26 (this conversation).

## Global Constraints

- Never commit locally until every change is complete; then commit and push (the user asks to commit to the remote repository).
- Do NOT launch more than 2 subagents at once or more than 4 total.
- Tests must pass: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` (with placeholder `DATABASE_URL`).
- All new copy must exist in `en`, `es`, and `vi` (Dict type in `src/i18n/en.ts`).
- README.md must be updated: tech stack, project structure (new files), blog seeded-articles table, test count.
- Existing tests in `scripts/ui-regressions.test.mjs` (21 UI guards), `scripts/readability.test.mjs` (24), etc. must keep passing.
- Do not break existing blog markers or the Products page structure/order used by `scripts/ui-regressions.test.mjs` (search for product page assertions before editing).

## Review Focus

1. Video path with spaces (`official tecnoindicator launch.mp4`) must be used verbatim in the `<source src>` — browsers accept spaces in URLs, but React must not double-encode; use plain string path in `src`. Verify with a test assertion on exact string.
2. `__VIDEO__:` marker parsing with an optional empty caption, and malformed payload (missing src) must not crash.
3. Reading time must not count marker tokens (e.g. `__CAREERS_CTA__`, `__VIDEO__:...`) as words.
4. `product.launchVideo` keys must be present in all 3 locales; i18n tests may check structure.
5. Blog post must not have a `references` field, must include the CAREERS_CTA marker last so buttons appear after the body; and the video must be embedded inside the article body.

---

### Task 1: Video renderer in blog (`BlogContent.tsx`)

**Files:**
- Modify: `src/components/pages/BlogContent.tsx`
- Test: `scripts/ui-regressions.test.mjs`

**Interfaces:**
- Produces: support for body marker `__VIDEO__:<src>|<label>|<optional caption>` rendered inside `renderBodyBlock`.
- Produces: `readingTime(body: string[])` excludes marker blocks starting with `__IMAGE__:`, `__VIDEO__:`, `__SUBTITLE__:`.
- Produces: marker constant maybe `const VIDEO_MARKER = "__VIDEO__:"` not necessary; simple string checks.

- [ ] **Step 1: Add failing test in `scripts/ui-regressions.test.mjs`**

```js
test("blog articles render embedded videos from __VIDEO__ markers", () => {
  const blog = read("src/components/pages/BlogContent.tsx");
  const seed = read("src/lib/blog.ts");
  assert.match(blog, /block\.startsWith\("__VIDEO__:"\)/);
  assert.match(blog, /<video/);
  assert.match(blog, /controls/);
  assert.match(blog, /preload="metadata"/);
  assert.match(seed, /__VIDEO__:\/video\/blog\/lobot 2026 recap\.mp4/);
});
```

- [ ] **Step 2: Run test to verify it fails** `npm test` → FAIL (no `__VIDEO__` handler yet).

- [ ] **Step 3: Implement `__VIDEO__:` branch in `renderBodyBlock` and fix `readingTime`**

In `renderBodyBlock`, after the `__IMAGE__:` branch:

```tsx
if (block.startsWith("__VIDEO__:")) {
  const payload = block.slice("__VIDEO__:".length);
  const [src = "", label = "", caption = ""] = payload.split("|");
  return (
    <figure key={index} className="my-10">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[var(--edge)] bg-black">
        <video
          controls
          playsInline
          preload="metadata"
          width={1280}
          height={720}
          className="h-full w-full"
          aria-label={label.trim() || undefined}
        >
          <source src={src.trim()} type="video/mp4" />
        </video>
      </div>
      {caption.trim() ? (
        <figcaption className="mt-3 text-center font-mono text-[10.5px] tracking-[0.12em] text-[var(--ink-mute)] uppercase">
          {caption.trim()}
        </figcaption>
      ) : null}
    </figure>
  );
}
```

In `readingTime`, change the filter to:

```ts
.filter((paragraph) => !paragraph.startsWith("__IMAGE__:") && !paragraph.startsWith("__VIDEO__:") && !paragraph.startsWith("__SUBTITLE__:"))
```

- [ ] **Step 4: Run `npm test`** → the new test may still fail on the blog.ts seed assertion until Task 3; that's expected — Task 3 completes it. The `BlogContent` assertions pass.

---

### Task 2: TecnoIndicator launch video section (`ProductContent.tsx` + i18n)

**Files:**
- Modify: `src/components/pages/ProductContent.tsx`
- Modify: `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/vi.ts`
- Test: `scripts/ui-regressions.test.mjs`

**Interfaces:**
- i18n shape under `product`:

```ts
launchVideo: {
  title: string;
  description: string;
  label: string; // aria-label / video title
}
```

en:
- title: `"Official TecnoIndicator launch"`
- description: `"Watch the official TecnoIndicator launch: what the studio does, how the three scenarios work and how to read a ten-year energy forecast in seconds."`
- label: `"Official TecnoIndicator launch video"`

es:
- title: `"Lanzamiento oficial de TecnoIndicator"`
- description: `"Mira el lanzamiento oficial de TecnoIndicator: qué hace el estudio, cómo funcionan los tres escenarios y cómo leer un pronóstico energético a diez años en segundos."`
- label: `"Vídeo del lanzamiento oficial de TecnoIndicator"`

vi:
- title: `"Ra mắt chính thức TecnoIndicator"`
- description: `"Xem video ra mắt chính thức TecnoIndicator: sản phẩm làm được gì, ba kịch bản hoạt động ra sao và cách đọc dự báo giá năng lượng 10 năm trong vài giây."`
- label: `"Video ra mắt chính thức TecnoIndicator"`

- Component: add a `LaunchVideo` function inside `ProductContent.tsx` (or inline section) rendering between `</PageHero>` and `<Chapter index={1} id="problem" label="Problem">`:

```tsx
<Section className="pt-10">
  <SectionHead index="00" title={p.launchVideo.title} subtitle={p.launchVideo.description} />
  <Reveal className="mt-10">
    <figure className="mx-auto max-w-3xl">
      <div className="relative aspect-video w-full overflow-hidden rounded-[1.8rem] border border-teal-400/20 bg-black">
        <video
          controls
          playsInline
          preload="metadata"
          loading="lazy"
          width={1280}
          height={720}
          className="h-full w-full"
          aria-label={p.launchVideo.label}
        >
          <source src="/video/blog/official tecnoindicator launch.mp4" type="video/mp4" />
        </video>
      </div>
    </figure>
  </Reveal>
</Section>
```

Note: `loading="lazy"` on `<video>` is not in React's TS types for older `@types/react`? React 19 types include `loading`? Check `npx tsc` — if TS errors, spread `{...({ loading: "lazy" } as object)}` or use `// @ts-expect-error`? Better: check `node_modules/@types/react/index.d.ts` for `VideoHTMLAttributes`; React 19.2 may include `loading?: "eager" | "lazy"` on HTMLAttributes. Verify with grep before choosing; if absent, spread via `{...({ loading: "lazy" } as Record<string, string>)}`.

- [ ] **Step 1: Add test** in `scripts/ui-regressions.test.mjs`:

```js
test("TecnoIndicator page embeds the official launch video between the dashboard and Core problem", () => {
  const page = read("src/components/pages/ProductContent.tsx");
  const heroEnd = page.indexOf("</PageHero>");
  const problem = page.indexOf('id="problem"');
  const video = page.indexOf("official tecnoindicator launch.mp4");
  assert.ok(heroEnd > 0 && problem > heroEnd, "Core problem chapter must come after the hero");
  assert.ok(video > heroEnd && video < problem, "launch video must sit between the dashboard hero and Core problem");
  assert.match(page, /<video[\s\S]*?controls/);
  assert.match(page, /preload="metadata"/);
  for (const [name, file] of [["en", en], ["es", es], ["vi", vi]]) {
    assert.ok(/launchVideo:\s*\{[\s\S]*?title:\s*"[^"]+"[\s\S]*?description:\s*"[^"]+"/.test(file), `${name}: product.launchVideo missing`);
  }
});
```

- [ ] **Step 2: Run test → fails.**
- [ ] **Step 3: Implement** i18n in all three locales + `ProductContent.tsx` section. Keep `<Chapter index={1} id="problem" ...>` unchanged.
- [ ] **Step 4: Run `npm test` and `npm run typecheck`.**

---

### Task 3: "LoBot 2026 Recap" blog post (`src/lib/blog.ts`)

**Files:**
- Modify: `src/lib/blog.ts`
- Test: `scripts/ui-regressions.test.mjs`

**Content requirements:**
- New post at top of `SEED_POSTS` (newest first):
  - `slug: "lobot-2026-recap"`
  - `author: "LoBot LLC Team"`
  - `coverEmoji: "🎬"` (fallback)
  - `coverImage: "/images/blog/lobot 2026 recap.png"`
  - `publishedAt: "2026-12-26"`
- Trilingual (`en`, `es`, `vi`), each with `title`, `excerpt`, `body`.
- `title` en: `"LoBot 2026 Recap"`.
- Long article: every locale ~1200+ words (at least ~25–30 paragraphs), with `__SUBTITLE__:` sections.
- Events (from https://lobotllc.vercel.app/about timeline): Sep 2026 TecnoIndicator born (open source flagship energy price forecasting app); Oct 2026 LoBot LLC founded; Nov 2026 >500 commits and >100 PRs across repos; Dec 2026 TecnoIndicator v1.0 released and fully restored after Vercel infrastructure accident; Dec 2026–present continuous improvement. Also mention mission/values, open-source community stats (11+ developers est. / 8 human contributors / 3 AI agents & bots / 952+ contributions / 219 PRs / 12 forks from site snapshot on 2026-12-26), work culture, and the 2026 privacy stance post as notable 2026 events. Avoid inventing precise facts not on the about page beyond phrasing them as roundup.
- Include video inside body:
  `"__VIDEO__:/video/blog/lobot 2026 recap.mp4|LoBot 2026 Recap video|Watch LoBot 2026 Recap"` (en), translated label/caption for es/vi, same src.
- Strong final CTA section in body before buttons, e.g. `__SUBTITLE__:Join us in 2027` + a persuasive paragraph, then the final marker `"__CAREERS_CTA__"`.
- No `references` property.
- The article renderer's careers CTA (used by `__CAREERS_CTA__`) renders two buttons: `MagneticButton href="/careers" variant="ghost"` (Careers, white ghost on dark theme) and `MagneticButton href="/careers#apply"` (Apply now! primary cyan). Confirm CSS `.btn-primary` is cyan/teal and `.btn-ghost` is white/transparent. Current code for hasCareersCta branch:

```tsx
<MagneticButton href="/careers" variant="ghost" className="!px-5 !py-3">
  {t.nav.careers}
</MagneticButton>
<MagneticButton href="/careers#apply" className="!px-5 !py-3">
  {t.blog.applyNow}
</MagneticButton>
```

The user asks for "white Careers and cyan Apply now!" — in dark theme `.btn-ghost` is white outline; in light theme `.btn-ghost` differs. Check `.btn-primary` color: it's teal (#14b8a6 / brand) which appears cyan. Requirement satisfied by existing `__CAREERS_CTA__`; verify `t.blog.applyNow === "Apply now!"` in en (and check es/vi).

- [ ] **Step 1: Add test** in `scripts/ui-regressions.test.mjs`:

```js
test("the LoBot 2026 Recap post is seeded with video, cover image, strong CTA and no references", () => {
  const seed = read("src/lib/blog.ts");
  const start = seed.indexOf('slug: "lobot-2026-recap"');
  assert.ok(start > -1, "lobot-2026-recap seed post missing");
  const block = seed.slice(start, seed.indexOf('slug: "lobot-tecnoindicator-fully-restored"'));
  assert.match(block, /author: "LoBot LLC Team"/);
  assert.match(block, /publishedAt: "2026-12-26"/);
  assert.match(block, /coverImage: "\/images\/blog\/lobot 2026 recap\.png"/);
  assert.match(block, /__VIDEO__:\/video\/blog\/lobot 2026 recap\.mp4/);
  assert.match(block, /__CAREERS_CTA__/);
  assert.doesNotMatch(block, /references:/);
  const titles = block.match(/title:\s*"[^"]+"/g) ?? [];
  assert.ok(titles.length >= 3, "title must exist in en/es/vi");
  // long article: at least 25 body blocks per locale (en/es/vi)
  const bodyArrays = block.match(/body:\s*\[[\s\S]*?\],/g) ?? [];
  assert.equal(bodyArrays.length, 3, "body for en, es and vi");
  for (const body of bodyArrays) {
    const entries = body.match(/^\s{10}"(?:[^"\\]|\\.)*",?$/gm) ?? [];
    assert.ok(entries.length >= 25, `expected a long article, got ${entries.length} blocks`);
  }
});
```

(Adjust indentation regex to match actual formatting of seed bodies — inspect after writing so test passes authentically; the intent is ≥25 body blocks per locale and ≥1200 words per locale, which can be checked by stripping markers and counting words.)

- [ ] **Step 2: Run test → fails.**
- [ ] **Step 3: Write the full trilingual seed post** in `src/lib/blog.ts` at the top of `SEED_POSTS` (24+ paragraphs per locale, ~1300+ words per locale).
- [ ] **Step 4: Run `npm test`.**

---

### Task 4: Skills documentation (`.github/skills/SKILL.md`, `skills-lock.json`)

**Files:**
- Create: `.github/skills/SKILL.md`
- Modify: `skills-lock.json` (add fetched skill `anthropics/skills` → `frontend-design` from https://skills.sh if lockfile format supports; inspect existing format first)

- [ ] **Step 1: Read `skills-lock.json`** to see existing schema; also create `.github/skills/SKILL.md` documenting: skill `frontend-design` (repository anthropics/skills, source https://skills.sh/anthropics/skills/frontend-design, fetched 2026-12-26), what it prescribes, how applied here (video figure styling, typography, no generic defaults), plus local skills used `modern-web-guidance` (guide `lazy-load-video-and-audio`: `loading="lazy"`, explicit `width`/`height`, `preload="metadata"`, `controls`, progressive enhancement fallback) and `writing-plans`.
- [ ] **Step 2: Verify** file exists and skills-lock.json remains valid JSON (`node -e "JSON.parse(require('fs').readFileSync('skills-lock.json','utf8'))"`).

---

### Task 5: README.md update

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** Update:
  - Blog seeded articles table: add `2026-12-26 | lobot-2026-recap | LoBot 2026 Recap — embedded recap video, trilingual, strong careers CTA` at top.
  - Article features: add `__VIDEO__:` inline video marker description (`__VIDEO__:/video/blog/<name>|<label>|<caption>`).
  - Project structure: add `public/video/blog/*.mp4`, `docs/plans/...`, `.github/skills/SKILL.md`; note new ProductContent launch video section.
  - TecnoIndicator section description: mention launch video between dashboard and Core problem.
  - Test count in Quality Checks section (after running `npm test`, update "102" to new count and include new guards).
  - Tech stack: note skills from skills.sh (`frontend-design` from anthropics/skills; modern-web-guidance).
- [ ] **Step 2:** Verify README structure matches `find . -not -path './node_modules/*' ...` (file count line too).

---

### Task 6: Verification

- [ ] `npm test` — all pass.
- [ ] `npm run typecheck` — clean.
- [ ] `npm run lint` — clean.
- [ ] `DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:5432/app_db npm run build` — clean.
- [ ] Start production server (or dev) and curl `/products/tecnoindicator` to confirm the video src and title appear between hero and Core problem in SSR HTML; curl `/blog/lobot-2026-recap` and confirm cover image, video src, CTA links `/careers` and `/careers#apply`, and no References heading; curl `/api/blog` to confirm new post is first. Ensure server is stopped after.
- [ ] `git add -A && git commit -m "..." && git push -u origin kilo/quantum-otter-n2n` (remote is https://github.com/nope1223/lobot-homepage.git). Only after all checks pass. If push fails due to auth, report clearly.
