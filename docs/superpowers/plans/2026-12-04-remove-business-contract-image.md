# Remove business contract.png from Launch Blog Post

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove the "business contract.png" inline image and its alt/caption from the LoBot TecnoIndicator v1.0 launch blog post in all three languages, and delete the image file from the repository.

**Architecture:** The blog post content lives in `src/lib/blog.ts` as seeded data (`SEED_POSTS`). The inline image is referenced via the `__IMAGE__:/images/blog/business contract.png|<alt>|<caption>` marker in each locale's body array. The physical file sits at `public/images/blog/business contract.png`. The README.md documents this image in the project structure tree.

**Tech Stack:** Next.js 16.4.5, TypeScript, no new dependencies.

## Global Constraints

- Only modify the launch post (slug `lobot-tecnoindicator-v1-0-official-launch`).
- Remove exactly one `__IMAGE__` marker per locale (the one referencing `business contract.png`).
- Delete the physical file from `public/images/blog/`.
- Update README.md project structure to remove the image entry.
- Run `npm run typecheck` and `npm run lint` after edits; both must pass.
- No git commits by subagents; coordinator handles final commit.

## Review Focus

- No dangling `__IMAGE__` markers referencing the deleted file.
- File actually removed from filesystem (git shows deleted).
- README tree no longer lists the image.
- Typecheck and lint pass.

---

### Task 1: Remove image markers from blog post content

**Files:**
- Modify: `src/lib/blog.ts`

**Interfaces:**
- Consumes: current `SEED_POSTS[0]` with three `__IMAGE__` markers (energy forecast + business contract in each locale).
- Produces: same post with only the energy forecast `__IMAGE__` marker remaining in each locale.

- [ ] **Step 1: Edit the `en` translation body array**

  Remove line 35 (the `__IMAGE__:/images/blog/business contract.png|A signed business contract on a desk|A forecast before signature means a contract signed with fewer unknowns.` entry). Keep the energy forecast image (line 32) and all other content unchanged.

- [ ] **Step 2: Edit the `es` translation body array**

  Remove line 53 (the `__IMAGE__:/images/blog/business contract.png|Un contrato comercial firmado sobre una mesa|Un pronóstico previo a la firma reduce las incógnitas del contrato.` entry). Keep the energy forecast image (line 50) and all other content unchanged.

- [ ] **Step 3: Edit the `vi` translation body array**

  Remove line 70 (the `__IMAGE__:/images/blog/business contract.png|Hợp đồng kinh doanh đã ký trên bàn làm việc|Dự báo trước khi ký giúp hợp đồng ít biến số hơn.` entry). Keep the energy forecast image (line 67) and all other content unchanged.

- [ ] **Step 4: Verify**

  Run: `grep -n "business contract.png" src/lib/blog.ts`
  Expected: no matches.

  Run: `npm run typecheck`
  Expected: exit 0.

---

### Task 2: Delete the image file and update README

**Files:**
- Delete: `public/images/blog/business contract.png`
- Modify: `README.md`

**Interfaces:**
- Consumes: current README project structure listing the image under `public/images/blog/`.
- Produces: README without that line; file gone from disk.

- [ ] **Step 1: Delete the physical file**

  Run: `rm "/workspace/app/public/images/blog/business contract.png"`
  Verify: `ls "/workspace/app/public/images/blog/business contract.png" 2>&1 | grep -i "no such file"`

- [ ] **Step 2: Update README.md project structure**

  Remove the line `│       ├── business contract.png                    # Inline — launch article (business/logistics impact)` from the `public/images/blog/` tree section. Keep all other image entries and formatting intact.

- [ ] **Step 3: Verify**

  Run: `grep -n "business contract.png" README.md`
  Expected: no matches.

  Run: `npm run lint`
  Expected: exit 0.
