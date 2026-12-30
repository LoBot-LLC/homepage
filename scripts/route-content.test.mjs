import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const exists = (path) => existsSync(new URL(`../${path}`, import.meta.url));

test("every public route and API route is present", () => {
  for (const path of ["src/app/page.tsx", "src/app/about/page.tsx", "src/app/policy/page.tsx", "src/app/products/page.tsx", "src/app/products/tecnoindicator/page.tsx", "src/app/blog/page.tsx", "src/app/blog/[slug]/page.tsx", "src/app/careers/page.tsx", "src/app/not-found.tsx", "src/app/api/blog/route.ts", "src/app/api/blog/[slug]/route.ts", "src/app/api/health/route.ts"]) assert.ok(exists(path), path);
});

test("home retains every company subject and the contact portal", () => {
  const home = read("src/components/pages/HomeContent.tsx");
  for (const id of ["problem", "solution", "ecosystem", "ai-core", "contact"]) assert.match(home, new RegExp(`id="${id}"`));
  for (const token of ["ForecastConsole", "OrbitalTelemetry", "h.problem.items", "h.solution.items", "h.ai.features", "h.ai.steps", "EmailCopyChip"]) assert.ok(home.includes(token), token);
});

test("about retains media, missions, milestones, community data, and culture", () => {
  const about = read("src/components/pages/AboutContent.tsx");
  for (const token of ["AudioPlayer", "a.mission.items", "a.milestones.items", "statCards", "stats.mostActiveDeveloper", "a.culture.items"]) assert.ok(about.includes(token), token);
});

test("product retains forecast interaction, launch media, comparison, and audiences", () => {
  const product = read("src/components/pages/ProductContent.tsx");
  for (const token of ["ScenarioChart", "setActive(scenario.key)", "official tecnoindicator launch.mp4", "ProblemExplorer", "p.features.items", "comparison-table", "p.audience.items", "TECNO_URL", "TECNO_GITHUB"]) assert.ok(product.includes(token), token);
  assert.match(product, /<video[\s\S]*?controls/);
  assert.match(product, /preload="metadata"/);
});

test("careers keeps role-level and track selection in application links", () => {
  const careers = read("src/components/pages/CareersContent.tsx");
  for (const token of ["RoleCard", "selectedLevel", "selectedTrack", "buildSubject", "mailto", "careers-email", "CopyButton"]) assert.ok(careers.includes(token), token);
});

test("policy keeps employee rules and the complete applicant explorer", () => {
  const policy = read("src/components/pages/PolicyContent.tsx");
  const explorer = read("src/components/policy/ApplicantsExplorer.tsx");
  assert.match(policy, /p\.employees\.items\.map/);
  assert.match(policy, /<ApplicantsExplorer \/>/);
  for (const token of ["policy-role", "policy-apply", "a.roles.map", "a.steps.map", "a.cv", "a.core"]) assert.ok(explorer.includes(token), token);
});

test("blog list and article retain covers, citations, media, and references", () => {
  const blog = read("src/components/pages/BlogContent.tsx");
  for (const token of ["blog-card", "__VIDEO__:", "<video", "controls", "preload=\"metadata\"", "renderTextWithCitations", "references", "post-date"]) assert.ok(blog.includes(token), token);
});

test("the not-found page has working recovery links", () => {
  const notFound = read("src/app/not-found.tsx");
  assert.match(notFound, /href="\/"/);
  assert.match(notFound, /href="\/blog"/);
  assert.match(notFound, /404/);
});

test("all locales retain the localized skip navigation", () => {
  for (const locale of ["en", "es", "vi"]) assert.match(read(`src/i18n/${locale}.ts`), /nav:\s*\{[\s\S]*?skip:\s*"[^"]+"/);
});
