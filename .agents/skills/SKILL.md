# Installed Agent Skills

Registry of agent skills fetched from [skills.sh](https://www.skills.sh) and installed into this repository for future tasks.

## immersive-3d-web

- **Source**: `flaeren/immersive-3d-web` (skills.sh: <https://www.skills.sh/flaeren/immersive-3d-web/immersive-3d-web>)
- **Path**: `.agents/skills/immersive-3d-web/SKILL.md` (+ `reference/*.md`)
- **What it does**: Curated Three.js / React Three Fiber / drei / GSAP guidance for high-end interactive 3D web experiences — concept-to-form decisions, scene graph and `InstancedMesh` performance budgets, GSAP choreography, retrofit strategy for existing sites, and anti-patterns.
- **How to use**: Read `reference/retrofit.md` before adding 3D to an existing codebase, `reference/performance.md` for instancing / merged draws, and `reference/micro-interactions.md` for UI polish.
- **Used for**: Designing and fine-tuning the four live seasonal Settings → Theme environments (`cnyScene`, `christmasScene`, `halloweenScene`, `reunionScene`), their instanced objects, continuous motion, GSAP interaction choreography, and the Canvas 2D renderer tier for hardware-acceleration-off visitors. The accuracy and liveness upgrade of the CNY, Halloween and Reunion scenes used its retrofit, instancing and micro-interaction guidance.
- **Note**: Keeps Three.js out of the initial bundle via lazy dynamic imports, caps DPR and lights per scene, disposes every GPU resource on theme switch, and never ships a frozen static frame.

## enhance-motion

- **Source**: `kensaurus/skills` (skills.sh: <https://www.skills.sh/kensaurus/cursor-kenji/enhance-motion>; repo: <https://github.com/kensaurus/skills/tree/main/skills/enhance-motion>)
- **Path**: `.agents/skills/enhance-motion/SKILL.md`
- **What it does**: Audits an existing web app's motion, then applies one coherent, reduced-motion-safe pass: lightest-tier tool per interaction, a single motion-token SSOT (durations, easings, distance), GPU-only `transform`/`opacity` animation, and a verification gate (reduced motion, 60fps, build/typecheck).
- **How to use**: Run Phase 0 discovery (`rg` for motion libraries, keyframes and `prefers-reduced-motion`), define the motion tokens once, then apply them. Before any browser verification, read `protocol-browser-anti-stall`.
- **Used for**: Building the shared `MOTION` token SSOT (`fast`/`base`/`slow`/`entrance`, easing names, `reducedSpeed`) in `src/components/festive/three-utils.ts` so that the CNY, Halloween and Reunion scene choreography uses coherent timings; the reduced-motion rule that slows scenes (never freezes them) and keeps essential feedback; and the checklist that guards every scene with `scripts/festive-motion.test.mjs`.
- **Note**: The browser Playwright verification phase could not run in this sandbox (no bundled browser download), so runtime verification used the production build, typecheck, lint, tests and HTTP smoke checks.

## webapp-testing

- **Source**: `anthropics/skills` (skills.sh: <https://www.skills.sh/anthropics/skills/webapp-testing>)
- **Path**: `.agents/skills/webapp-testing/SKILL.md`
- **What it does**: Toolkit for interacting with and testing local web applications using Playwright. Supports verifying frontend functionality, debugging UI behavior, capturing browser screenshots, and viewing browser logs.
- **How to use**: Load the skill with the `skill` tool (`id: webapp-testing`). It ships a `scripts/with_server.py` helper that starts a dev server, waits for the port, runs a Playwright automation script, and tears the server down:

  ```bash
  python scripts/with_server.py --server "npm run dev" --port 3000 -- python your_automation.py
  ```

  Follow its reconnaissance-then-action pattern: navigate, `wait_for_load_state('networkidle')`, screenshot / inspect DOM, then act on discovered selectors.
- **Used for**: Verifying the "LoBot's open-source community" chapter renders live GitHub statistics (Developers (Est), Human contributors, AI Agents and Bots, Contributions, Pull Requests, Forks) against a running Next.js dev/prod server.
- **Note**: This sandbox has no `python3`; use the pattern via the harness browser tooling (`browser.*`) or Node-based Playwright when the Python helper is unavailable.
