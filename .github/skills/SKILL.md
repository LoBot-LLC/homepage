# LoBot website skills

Fetched and applied for the whole-site space UI rewrite on 2026-12-30. The implementation plan is `docs/plans/2026-12-30-space-ui-rewrite.md`; pinned source metadata is also in `skills-lock.json`.

## `threejs-web`

- Fetched from: https://www.skills.sh/cesartevisual/threejs-skills/threejs-web
- Repository: `cesartevisual/threejs-skills`
- Commit: `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`
- Skill SHA-256: `e74d5c44db9a3435dc41af7145e525c8caeeef5038b3d2a29a9232a5343e118b`
- Skill path: `skills/threejs-web/SKILL.md`

### Fetched guidance

Use the installed Three.js version and inspect the current canvas owner. Build a small responsive vertical slice with one subject, an interaction, and loading/error states before expanding. Keep core actions in semantic HTML. Define sizing, resource ownership, motion preferences, and fallback behavior. Verify rendering, resizing, and interaction in a browser and report fixture or device limits.

### How it was applied

`src/components/space/SpaceScene.tsx` is the single renderer owner. It uses the installed `three` package directly, owns resize and animation cleanup, and leaves all actions as semantic links and buttons. The CSS-space scene is rendered before WebGL and remains available on failure.

## `threejs-accessibility`

- Fetched from: https://www.skills.sh/cesartevisual/threejs-skills/threejs-accessibility
- Repository: `cesartevisual/threejs-skills`
- Commit: `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`
- Skill SHA-256: `d4b7a54768b58ce7ec38ce17547a9be4bcbd84bb19f0ab740c55dd967449c5a3`
- Skill path: `skills/threejs-accessibility/SKILL.md`

### Fetched guidance

Identify what the view communicates, hide decorative scenes from assistive technology, and expose essential information in HTML. Use native controls and status text backed by the same state. Provide visible focus, logical tab order, keyboard alternatives, and an escape from captured interaction. Apply reduced motion at startup and when it changes; remove nonessential camera travel, parallax, auto-rotation, and flashing. Provide useful loading, failure, and unsupported-device HTML and test WebGL-unavailable states.

### How it was applied

The canvas and CSS-space drawing are decorative and `aria-hidden`. Forecast values, commodity signals, navigation, and all essential content remain semantic HTML. The renderer exposes a status element, handles context loss, and selects the complete CSS composition for missing or software WebGL contexts. Reduced-motion CSS keeps content visible and removes canvas animation.

## `gsap-core`

- Fetched from: https://www.skills.sh/greensock/gsap-skills/gsap-core
- Repository: `greensock/gsap-skills`
- Commit: `aed9cfd3277740755f6bfc1155c7aa645403b760`
- Skill SHA-256: `3887b47e050ab5afbe2a9a820f23d39fa02ab785e06a343be44c6f91d84d12b3`
- Skill path: `skills/gsap-core/SKILL.md`

### Fetched guidance

Use GSAP core `to`, `from`, `fromTo`, and `set` with transform aliases and suitable eases. Use staggers for coordinated reveals and `gsap.matchMedia()` for responsive and reduced-motion behavior so animations revert automatically when conditions no longer match.

### How it was applied

`SpaceMotion` uses `gsap.matchMedia`, `fromTo`, ScrollTrigger, and cleanup on route changes. `SpaceScene` uses a separate matchMedia context for orbital rotation and satellite motion. Lenis is disabled when reduced motion is requested.

## `frontend-design` (retained)

- Source: https://www.skills.sh/anthropics/skills/frontend-design
- Repository: `anthropics/skills`
- Commit: `719bc4d770751e89b8937629f83a2f87bcdef070`
- Skill SHA-256: `d91970639e9f5c37682ac7ab60094d35f1c7c1f38d731bd56396563aee10c1d3`
- Local reference: `.github/skills/references/frontend-design.md`

Applied as **LoBot Mission / Deep Orbit**: dark mission-control surfaces, editorial display type, cyan/ion accents, orbital diagrams, and product-specific telemetry. The design is grounded in AI, logistics, productivity, open source, and TecnoIndicator rather than a generic dashboard. One orchestrated GSAP reveal is used instead of scattered decorative motion.

## `web-design-guidelines` (retained)

- Source: https://www.skills.sh/vercel-labs/agent-skills/web-design-guidelines
- Repository: `vercel-labs/agent-skills`
- Commit: `18e8440f8e9eebe072fe1617bf19af957e942a97`
- Skill SHA-256: `360b1240acfffa95e76373db9f837a1f28aba8f6d4c361e3d588be0eaefaa070`
- Local references: `.github/skills/references/web-design-guidelines-SKILL.md` and `.github/skills/references/web-interface-guidelines.md`

Applied through a localized skip link, a focusable main target, visible `:focus-visible` styles, native language/theme selects, semantic buttons and links, readable contrast surfaces, responsive layouts, and reactive reduced-motion behavior.

## Earlier project records retained

- The TecnoIndicator launch-video and LoBot 2026 recap work used the same semantic video controls, explicit dimensions, lazy metadata loading, and localized captions. Those assets remain in `public/video/blog/` and are rendered by `ProductContent.tsx` and `BlogContent.tsx`.
- The community-stat icon work remains represented by the shared `Glyph` set in `src/components/Glyphs.tsx`; the About page keeps the six statistic cards and their stable keys.
- `canvas-design` was fetched during research but was not used: it targets markdown/PDF/PNG artwork rather than this website implementation.
