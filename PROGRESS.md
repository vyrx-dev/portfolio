# PROGRESS.md

> Living state file — update after every checklist item / fix. Read together with `docs/astro-migration.md` (phase checklist + history) and `docs/astro-research.md` (verified API notes).

## What this is

Astro migration of heyamit.dev (portfolio + blog). Branch `feat/astro`, `master` frozen until user approval. Goal: static HTML content, per-post og images, AdSense-ready blog, identical design. Phases P0–P8 complete + verified; P9 (preview/merge) waiting on user. AGENTS.md split into focused files under `docs/agents/` (style, architecture, blog, api-endpoints, adsense, customization), auto-loaded via `opencode.json` `instructions` globs.

## Current status (2026-10-18, post-review session)

User reviewed dev server and reported broken interactivity + layout issues. Investigation done (headless Brave CDP):

- **Root cause found & fixed**: `node_modules/.vite/deps` was poisoned — `react/jsx-dev-runtime` prebundled with `NODE_ENV=production` (`jsxDEV = void 0`) → every island import crashed → all buttons/modals/lightbox/canvas dead. Fixed by `rm -rf node_modules/.vite` + fresh dev server. Fresh prebundle now resolves the development runtime. Verified post-fix in headless Brave: tl;dr modal opens, projects filters + card modal work, gears lightbox works, blog lightbox works, GitHub calendar renders "1325 contributions", ASCII portrait draws.
- Dev server: running on `:8080` (restarted with clean cache by orchestrator).
- Post-review fixes A1–A4: applied + verified 2026-10-18 (gate green, CDP clean — see Session log).
- P9 remaining: user reviews dev/preview → delete `legacy/` → merge `feat/astro` → master.

## Critical knowledge

### Dev interactivity dies → clear vite dep cache
Symptom: all islands dead (buttons, modals, lightboxes, blank canvas, infinite shimmer), console shows `_jsxDEV is not a function` / `[astro-island] Error hydrating`.
Cause: `node_modules/.vite/deps` prebundled in production mode gets reused; `NODE_ENV` is not part of the cache hash.
Fix: `npx astro dev stop && rm -rf node_modules/.vite && npm run dev`.

### Verification tooling
- Gate: `npm run check && npm run lint && npm run build` → 0 errors, 0 warnings (7 lucide `Github` deprecation hints are pre-existing, OK).
- Headless browser (NixOS): `/nix/store/smfyji5f1zm3nrw8b28gysbms0qzsdzw-brave-1.96.61/bin/brave` with `--headless=new --no-sandbox --remote-debugging-port=9333 --user-data-dir=/tmp/opencode/brave-*` (CDP driven via Node's global WebSocket — no deps).
- Disposable scripts in `/tmp/opencode/`: `cdp-test.mjs` (interaction smoke: hydration, tl;dr modal, filters, lightbox), `cdp-errors.mjs` (full console error dump per page), `cdp-post.mjs` (blog scroll + image checks). Re-create if missing (see git history of this session or rewrite from PROGRESS notes). Requires dev server on `:8080`.
- Build output goes to `.vercel/output/static/` (NOT `dist/`, Vercel adapter).

### Local env
No `.env` locally → `/api/coding-status` badge hidden and `/api/github` empty state are EXPECTED (keys live in Vercel env). For local parity add `WAKATIME_API_KEY` / `GITHUB_TOKEN` to `.env`.

## Reported issues — status

| Issue | Status |
| --- | --- |
| Project cards not clickable | Fixed (vite cache clear, CDP-verified) |
| Astro audit: use Image component on /projects | Fixed (A4, astro:assets `Image` + `ImageMetadata`, 14 rendered images optimized to webp) |
| tl;dr not clickable, no ascii, no coding badge next to it | Fixed (cache; badge hidden locally without WAKATIME key — expected) |
| Contributions stuck shimmering | Fixed (cache; empty state locally without GITHUB_TOKEN — expected) |
| Why is privacy next to "top" in footer | Fixed (A1, privacy in left group after clock) |
| Contributions merged/open/closed buttons dead | Fixed (cache) |
| Projects apps/tui filter buttons dead | Fixed (cache) |
| Gears image zoom (lightbox) dead | Fixed (cache) |
| Blog page "weird, left-right long space" | Checked: post layout matches legacy (same max-w-4xl, TOC, code collapse, images ≤600px); code collapse + syntax highlighting verified working; lazy images load on scroll. Likely seen during broken-cache session. Re-check after A1–A4 |
| "Is this the recommended markdown pipeline?" | Yes — Astro content collections + markdown processor (satteri) + shiki. Standard recommended path; custom hast plugin only adds code-collapse UI, lazy images, external-link rels |

## Pending fixes (specs — keep exact)

**A1 — `src/components/Footer.astro`: privacy link placement.**
Currently right group = `privacy` + `top` button adjacent. Move `privacy` to the LEFT group (after the clock, separated by a `/` span styled `text-border`). Right group keeps only the `top` button. Keep lowercase, same hover classes.
**Status: DONE 2026-10-18 — moved as specced; verified in dev SSR + built html.**

**A2 — `src/components/GitHubCalendar.tsx`: hydration mismatch.**
Console: "Hydration failed because the server rendered HTML didn't match the client" → `<GitHubCalendar>` (react-github-calendar internals are date/width derived). Fix with a mounted gate, not config:
- add `const [mounted, setMounted] = useState(false); useEffect(() => setMounted(true), []);`
- `if (!mounted) return <div className="flex-shrink-0 min-h-[129px]" aria-hidden="true" />;`
- keep the rest (useWindowSize, transformData, theme, username) unchanged.
Result: server + first client render emit the same skeleton; the calendar renders after mount. No `client:only` change (SSR skeleton stays for layout stability).
**Status: DONE 2026-10-18 — mounted gate implemented with `useSyncExternalStore` (same pattern as `CodingStatus.tsx`); the literal `useState`+`useEffect` form fails the repo's react-hooks v7 `set-state-in-effect` lint rule (gate must stay 0 errors). Behavior identical: SSR + hydration render `<div class="flex-shrink-0 min-h-[129px]" aria-hidden="true" />`, calendar after mount.**

**A3 — `src/components/OpenSourceContributions.tsx`: React key warning.**
"Each child in a list should have a unique key" → `tabs.map((tab, i) => (<> ... </>))` returns a keyless fragment. Import `Fragment` from react and use `<Fragment key={tab}>...</Fragment>`. Nothing else.
**Status: DONE 2026-10-18 — `<Fragment key={tab}>` wrapper added; inner element keys untouched.**

**A4 — Projects page images via `astro:assets`.**
- `git mv` every image (`png|jpg|jpeg|webp`) from `public/projects/` → `src/assets/projects/` preserving subdirs. **Videos (`*.mp4`) stay in `public/projects/`** (Astro does not optimize video).
- `src/pages/projects.astro`: import each image (`import x from "../assets/projects/..."`); `Project.image?: ImageMetadata` (`import type { ImageMetadata } from "astro"`); set each `image:` to the import value.
- Pass strings to the island: `projects={PROJECTS.map((p) => ({ ...p, image: p.image?.src }))}` — `ProjectsInteractive.tsx` keeps its `image?: string` interface, NO component change.
- `src/components/ProjectCard.astro`: use `import { Image } from "astro:assets";` and `<Image src={project.image} alt={project.name} class="..." />` (same classes; Image adds width/height + optimized src → fixes audit + CLS). `image?: ImageMetadata` in its local interface.
- After: `grep -rn "/projects/" src` → only `*.mp4` video paths (and none that should be images). `public/projects/` must only contain `.mp4` files.
**Status: DONE 2026-10-18 — 16 images `git mv`'d to `src/assets/projects/` (subdirs preserved); `portfolio.png` + `home1.png` moved but are unreferenced so not imported (unused-import lint); 14 project images statically imported + `ImageMetadata`; island gets `PROJECTS.map((p) => ({ ...p, image: p.image?.src }))`; `ProjectCard` uses `<Image>` with identical classes; only 6 `.mp4` remain under `public/projects/`; videos unchanged.**

## Next steps

1. [x] Apply A1–A4 → gate → CDP smoke (`cdp-test.mjs` expects 0 hydration/jsxDEV exceptions; `cdp-errors.mjs` expects 0 errors on home/projects/post) → commit `fix: post-review — calendar hydration, key warning, footer privacy, project images`. Done 2026-10-18 — commit hash in Session log.
2. [x] AGENTS.md split into focused docs + opencode.json `instructions` sourcing (done 2026-10-18 — see Session log).
3. User re-reviews dev (`:8080`); then preview deploy via `git push -u origin feat/astro` → smoke og images → delete `legacy/` → merge to `master`.
4. User-side: AdSense account + `pub-` id (needs ~10–15 posts); Vercel env vars; optional local `.env`.

## Conventions quickref

No code comments. Lowercase UI text. Tailwind only (scoped `<style>` allowed only for JS-created elements). Islands `client:visible`. Keep StarCounter hardcoded fallbacks. Never touch `master`/push. `legacy/` is read-only until merge. `rel="noopener noreferrer"` on external links. Keep `vyrx_blog_theme` key + 4 themes. Doors: `npm run check && npm run lint && npm run build` before any commit.

## Session log

- 2026-10-18 · opencode · post-review fixes A1–A4 applied on `feat/astro`: A1 footer privacy moved to left group (after IST clock, `text-border` `/`); A2 GitHubCalendar mounted gate via `useSyncExternalStore` (repo pattern; literal useState+useEffect fails react-hooks `set-state-in-effect`), skeleton in SSR + hydration; A3 contributions tabs wrapped in `<Fragment key={tab}>`; A4 16 images `git mv` → `src/assets/projects/`, static imports + `ImageMetadata`, `ProjectCard` uses astro:assets `<Image>`, island receives `.src` strings, only 6 `.mp4` left in `public/projects/`.
- 2026-10-18 · opencode · gate: `check` 0 errors/0 warnings (7 lucide hints) · `lint` 0/0 · `build` green (`.vercel/output/static`, 14 images → optimized webp).
- 2026-10-18 · opencode · CDP (headless Brave): `cdp-test.mjs` 0 hydration/jsxDEV exceptions + 0 console errors; tl;dr modal, projects filters/card modal, gears lightbox, blog lightbox all pass · `cdp-errors.mjs` 0 console errors on home/projects/post.
- 2026-10-18 · opencode · commit: `77fce1e` `fix: post-review — calendar hydration, contributions key, footer privacy, project images via astro:assets` (hash recorded in this follow-up docs commit; a commit cannot embed its own hash).
- 2026-10-18 · opencode · docs split: AGENTS.md (148→32 lines) now a map over `docs/agents/*.md` (style, architecture, blog, api-endpoints, adsense, customization; star-counter rules folded into architecture); `opencode.json` added with `instructions: ["AGENTS.md", "docs/agents/*.md"]` (glob form confirmed in opencode rules docs); restart opencode for sessions to pick it up.
- 2026-10-18 · opencode · post-docs gate re-run: `check` 0 errors/0 warnings (7 lucide hints) · `lint` clean · `build` green (14 images reused from cache).
