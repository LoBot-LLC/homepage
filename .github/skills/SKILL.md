---
name: next-dev-loop
description: >
  Verify Next.js runtime behavior after editing app code. Use this skill to
  confirm a change actually works in a running app — not just that it compiles
  or type-checks. Combines /_next/mcp (Next.js's view) with agent-browser (the
  browser's view). Requires a running `next dev`.
source: https://www.skills.sh/vercel/next.js/next-dev-loop
repository: vercel/next.js (skills/next-dev-loop)
installed: .agents/skills/next-dev-loop/ (pinned in skills-lock.json)
---

# next-dev-loop

Installed with the `skills` CLI:

```bash
npx -y skills@latest add vercel/next.js --skill next-dev-loop -a codex -y
# → .agents/skills/next-dev-loop/SKILL.md   +   skills-lock.json
```

The canonical copy lives at `.agents/skills/next-dev-loop/SKILL.md`; this file
records the skill and how it is applied in **this** repository, so a future agent
does not have to rediscover the loop. Re-install/refresh with the command above.

## What the skill prescribes

Verify a change through two independent views of the same running app:

| View | What it knows | How to reach it |
|------|---------------|-----------------|
| `/_next/mcp` | routes, segments, RSC, server actions, server logs, and errors **as Next.js saw them** | JSON-RPC over HTTP POST on the dev-server origin |
| `agent-browser` | DOM, console, network, React fiber, vitals **as the browser saw them** | `agent-browser --session <id> --restore open <url>` |

Then check four failure modes after every edit: it **compiles**
(`get_compilation_issues`), it **runs without errors** (`get_errors` /
`get_logs`), it **behaves as intended** (drive the page), and **React-level
behaviour** is right (`agent-browser react tree --json`).

The two views cross-check each other: when they disagree, suspect the tooling
before the app.

## How it is applied here

Preflight (once per session, from the repo root):

```bash
# 1. the framework view — Next.js 16.4.5 with Turbopack is ≥ the 16.3 floor
next dev -H 0.0.0.0 -p 3000        # npm run dev

mcp() { curl -s -X POST http://localhost:3000/_next/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d "$1" | sed -n 's/^data: //p'; }   # SSE: read the `data:` line only

mcp '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
mcp '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_routes","arguments":{}}}'
mcp '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"get_compilation_issues","arguments":{}}}'
# → {"issues":[]}
```

Note that this route table is **filesystem truth**: `get_routes` lists all 11
entry points (`/`, `/about`, `/blog`, `/blog/[slug]`, `/careers`, `/policy`,
`/products`, `/products/tecnoindicator`, `/api/blog`, `/api/blog/[slug]`,
`/api/health`) without needing a browser session.

### Browser truth in this sandbox (known limitation)

`agent-browser` installs (`npm i -g agent-browser@latest` → 0.45.1) but Chrome
for Testing is fetched from `googlechromelabs.github.io`, which this sandbox
cannot reach (`agent-browser install` fails at the version manifest). Until that
network path exists, the browser half is approximated by:

1. the **server-rendered HTML** of every route (`curl` + assertions on the real
   markup — hrefs, `data-testid`s, anchor ids, scrims), and
2. **DOM-level behavioural tests** in `scripts/*.test.mjs` that run the real
   shipped functions against a fake DOM (`scripts/contact-nav.test.mjs` drives
   `scrollToId` through mount → scroll-lock → release with deterministic frames).

Everything the skill's `agent-browser` step would catch beyond that (computed
styles, focus order, actual tween frames) must be checked by hand in a browser
until a Chrome binary is reachable.

## Worked example — the "Contact us" CTA (see `PLAN-contact-nav.md`)

The defect: on `/about`, `/policy`, `/products`, `/blog`, `/careers` the navbar
CTA called `scrollToTarget("#contact")`, but `#contact` is chapter 05 of the home
page only → a dead control that still type-checked, linted and built.

The loop, as prescribed:

1. **Before the edit** — ask the running app, not the codebase: `get_routes`
   confirmed the five sub-routes exist as separate entry points, so the shared
   `<Navbar>` renders where the anchor does not.
2. **After the edit** — `get_compilation_issues` → `{"issues":[]}`;
   `curl /about` → `<a data-testid="nav-contact" href="/#contact">`,
   `curl /` → `href="#contact"`, and `id="contact"` appears exactly once, on `/`.
3. **Regression guard** — `npm test` (102/102) plus the fake-DOM scenario
   "from /about the CTA lands on chapter 05 / portal", so the runtime behaviour
   is reproducible in CI without a browser.

## Gotchas that bit this repo

- **`/_next/mcp` streams SSE.** A plain `sed 's/^data: //'` leaves the `event:`
  line and the JSON parse fails — use `sed -n 's/^data: //p'`.
- **A production build and `next dev` share `.next/`.** Stop dev before
  `npm run build`, and give the production server its own port (`3100`) so the
  readiness check cannot hit the dev server.
- **`curl` bypasses the browser** — it proves the markup, never the interaction.
  Anything scroll-, focus- or animation-dependent needs the fake-DOM test or a
  real browser.
- Page-level fragment links are a **class** of bug, not one bug: after fixing the
  navbar CTA, the blog's `/careers#apply` CTAs were verified by the same guard
  (`scripts/contact-nav.test.mjs` scans every `href="/path#id"` in `src/` and
  requires the destination page view to define that id).
