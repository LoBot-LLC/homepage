# Installed Agent Skills

Registry of agent skills fetched from [skills.sh](https://www.skills.sh) and installed into this repository for future tasks.

## immersive-3d-web

- **Source**: `flaeren/immersive-3d-web` (skills.sh: <https://www.skills.sh/flaeren/immersive-3d-web/immersive-3d-web>)
- **Path**: `.agents/skills/immersive-3d-web/SKILL.md` (+ `reference/*.md`)
- **What it does**: Curated Three.js / React Three Fiber / drei / GSAP guidance for high-end interactive 3D web experiences — concept-to-form decisions, scene graph and `InstancedMesh` performance budgets, GSAP choreography, retrofit strategy for existing sites, and anti-patterns.
- **How to use**: Read `reference/retrofit.md` before adding 3D to an existing codebase, `reference/performance.md` for instancing / merged draws, and `reference/micro-interactions.md` for UI polish.
- **Used for**: Designing and fine-tuning the four live seasonal Settings → Theme environments (`cnyScene`, `christmasScene`, `halloweenScene`, `reunionScene`), their instanced objects, continuous motion, GSAP interaction choreography, and the Canvas 2D renderer tier for hardware-acceleration-off visitors.
- **Note**: Keeps Three.js out of the initial bundle via lazy dynamic imports, caps DPR and lights per scene, disposes every GPU resource on theme switch, and never ships a frozen static frame.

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
