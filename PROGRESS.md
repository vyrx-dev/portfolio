# PROGRESS.md

> Living state file — update after every checklist item / fix. Read together with `docs/astro-migration.md` (phase checklist + history) and `docs/astro-research.md` (verified API notes).

## What this is

Astro migration of heyamit.dev (portfolio + blog). Branch `feat/astro`, `master` frozen until user approval. Goal: static HTML content, per-post og images, AdSense-ready blog, identical design. Phases P0–P8 complete + verified; rounds 2–3 of user review applied + verified 2026-10-18; P9 (preview/merge) waiting on user. AGENTS.md split into focused files under `docs/agents/` (style, architecture, blog, api-endpoints, adsense, customization), auto-loaded via `opencode.json` `instructions` globs.

## Current status (2026-10-18, round-3 design review)

User re-reviewed dev and reported: tl;dr modal renders as a "narrow vertical" strip, blog list redesign request, stack chips look clickable, resume/book-a-call bloat, and asked to try the Base16 Black Metal palette as an option. Outcome: tl;dr fixed (portal to body) + book-a-call added to the card (`ef57e26`); blog redesign was rejected and fully reverted — only real big post headings kept (`ef57e26`); hero restored exactly as original (`8ea670c`); black-metal palette implemented as a navbar toggle, gruvbox stays default (`354f8ec`).

- Coding pill root cause: the `CodingStatus` island SSR-renders nothing, and an empty island has no layout box (`display: contents` host) → its `client:visible` IntersectionObserver never fires → never hydrates (silent, no console error). Fixed with a same-size invisible placeholder (same pattern as `GitHubCalendar`); verified hydrating + rendering with the dev mock.
- Blog "weird layout" root cause: `.blog-content li { display: flex }` in `[slug].astro` made every inline child a flex item → exploded ragged columns. Fixed: block list items + absolute `▸` marker; screenshot-verified.
- Perf batch (user: "not snappy"): `prefetch` (viewport), videos `preload="none"` (−9.6 MB eager), gears images → astro:assets webp (−5.2 MB), unused `tanuj-portfolio.mp4` deleted, StarCounter graceful fallback, AsciiPortrait intrinsic canvas size, font preload narrowed.
- Dev ergonomics: `npm run dev:reset`; dev-only API mocks (`src/lib/devMocks.ts`) so the coding pill + contributions render locally.
- Dev server: fresh daemon on `:8080` (clean vite cache); CDP: 0 console errors on home/projects/post; coding pill + mock PRs + blog lists verified.
- Privacy link removed from footer at user request; `/privacy` page kept (unlinked) for AdSense compliance.

## Critical knowledge

### Dev interactivity dies → `npm run dev:reset`
Symptom: all islands dead (buttons, modals, lightboxes, blank canvas, infinite shimmer), console shows `_jsxDEV is not a function` / `[astro-island] Error hydrating`.
Cause: `node_modules/.vite/deps` is shared between dev and production tooling; `astro check`/`build` prebundle it with production `NODE_ENV` (not part of the cache hash). After a vite-config or dependency change, a gate run can re-poison the daemon.
Fix: `npm run dev:reset` = `astro dev stop; rm -rf node_modules/.vite && astro dev`. `astro dev` is a daemon — `astro dev stop|status|logs` manage it.

### Empty islands never hydrate (`client:visible`)
An island whose component SSR-renders `null` has no layout box (`display: contents` host) → IntersectionObserver never fires → no hydration, no console error. Fix = same-size placeholder in the empty state (`GitHubCalendar`, `CodingStatus`) or `client:load`/`client:idle`.

### Blog markdown cache (stale posts in dev)
The content-collections store (`.astro/data-store.json`; `node_modules/.astro/data-store.json` for builds) caches rendered markdown. After changing the blog render pipeline (`src/lib/blogMarkdown.mjs`), restart the daemon (`astro dev stop; astro dev`) or delete the store, or posts keep rendering with the old pipeline in dev.

### Verification tooling
- Gate: `npm run check && npm run lint && npm run build` → 0 errors, 0 warnings (7 lucide `Github` deprecation hints are pre-existing, OK).
- Headless browser (NixOS): headless Brave with `--no-sandbox --remote-debugging-port=9222 --user-data-dir=/tmp/opencode/brave-*` (CDP driven via Node's global WebSocket — no deps).
- Disposable scripts in `/tmp/opencode/`: `cdp-test.mjs` (interaction smoke), `cdp-errors.mjs` (console errors per page), `cdp-post.mjs`, `shot-slices.mjs` (slice screenshots + layout report, needs Brave on 9222), `check-home-state.mjs` (island hydration + api state), `check-island-boxes.mjs`, `h1-check.mjs`, `inspect-post.mjs`. Re-create if missing (rewrite from these notes). Requires dev server on `:8080`.
- Build output goes to `.vercel/output/static/` (NOT `dist/`, Vercel adapter).

### Local env & dev mocks
No `.env` locally. In dev, `/api/coding-status` + `/api/github` serve fake sample data from `src/lib/devMocks.ts` (obviously-fake wakatime values, mock PRs) — `import.meta.env.DEV` only, production untouched. Real keys on Vercel: `WAKATIME_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`.

## Applied fixes (round 2, 2026-10-18)

- Blog list layout — root cause `.blog-content li { display: flex }` in `src/pages/blog/[slug].astro` (every inline child became a flex item → ragged columns). Fix: block `li` + `padding-left: 1rem` + absolute `▸` marker. Screenshot-verified.
- Coding pill — `CodingStatus` never hydrated (empty-SSR island, see Critical knowledge). Fix: `<div className="h-[26px] w-[74px]" aria-hidden="true" />` placeholder in the empty state. CDP-verified (`ssr:false`, button in DOM).
- Privacy — footer link removed entirely (user request); `/privacy` page kept unlinked for AdSense.
- Clock — `Footer.astro` now ticks on wall-clock minute boundaries (`60000 - Date.now() % 60000`).
- Contributions — show less/more chevron `transition-transform` removed (static).
- Perf — `prefetch: { prefetchAll: true, defaultStrategy: "viewport" }`; 5 project videos `preload="none"`; unused `tanuj-portfolio.mp4` deleted; 3 gears images moved to `src/assets/desktop/` + `getImage()` webp; `StarCounter` failed-state fallback (no eternal `...`); `AsciiPortrait` canvas `width/height={480}`; font preload narrowed to latin normal.
- Dev mocks — `src/lib/devMocks.ts` + DEV-only branches in `/api/coding-status` and `/api/github`.
- Dev ergonomics — `npm run dev:reset` script.
- Parity checks (no change needed): post `h1` font, tl;dr button classes (character-identical to legacy), inline code style — earlier "weird" impressions came from the poisoned daemon.

## Applied fixes (round 3, 2026-10-18)

- tl;dr modal "narrow vertical" — root cause: `RecruiterModal` lived inside the hero `fade-in` wrapper whose `animation … both` leaves a transform, so `position: fixed` was contained by the 280px portrait column (local 248×517.5 @x=206 vs live 448×428.5 @x=414). Fix: `createPortal(…, document.body)` in `RecruiterCard.tsx`; card now rect-equal to live. Added "book a call" (`https://cal.com/amitwt`) to the card action row (`ef57e26`).
- Blog "real big headings" — removed the `content: "## "` / `"### "` `::before` markers; h2 1.5rem/600 + margin 2.5rem 0 1rem, h3 1.125rem/600 + margin 2rem 0 0.75rem (`ef57e26`). The full reading redesign (Agent 2: measure/prose/meta rows) was reverted per user — `src/lib/blogMarkdown.mjs`, `src/lib/blogPosts.ts`, `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro` restored to baseline.
- Hero restored exactly as original (bordered stack chips + resume/book-a-call buttons) after the boxed-stack/quiet-links and dot-text experiments were rejected (`8ea670c`).
- Base16 Black Metal palette option (`354f8ec`): `html[data-palette="black-metal"]` token overrides in `global.css` (+ selection/scrollbar/glow, plus a `[data-reading-theme="dark"]` scope so blog posts follow it); navbar `#palette-toggle` (hidden on `/blog`) with `vyrx_palette` localStorage persistence; pre-paint script in `Layout.astro` + `theme-color` sync; `GitHubCalendar` `CALENDAR_THEMES` + `palette-change` event for live recolor. CDP-verified: gruvbox default unchanged, toggle → black-metal live (bg #000, nav/calendar rose #dd9999), persists across pages and reloads, post pages under black-metal + paper reading theme still independent, 0 console errors. Caveat: shiki code blocks keep gruvbox colors under black-metal.

## Reported issues — status

| Issue | Status |
| --- | --- |
| All islands dead (cards, filters, lightboxes, canvas, shimmer) | Fixed (vite cache poison; recovery is now `npm run dev:reset`) |
| Coding pill missing ("no coding button") | Fixed — empty-SSR island never hydrated; placeholder added; dev mock renders sample pill. CDP-verified |
| Contributions stuck shimmering | Fixed (cache); dev mock renders sample PRs locally |
| tl;dr + ascii portrait | Fixed (cache) — verified working |
| Privacy link in footer | Removed entirely per user request; `/privacy` page kept unlinked (AdSense) |
| Blog "weird layout / ragged long space" | Fixed — `.blog-content li` flex-split; block + `▸` marker. Screenshot-verified |
| Contributions show less/more chevron animation | Removed (static) |
| Site "not snappy" | Perf batch applied (prefetch, assets, fallback, CLS); user to re-check |
| Post h1 font / tl;dr classes / inline code vs master | Verified identical (no change needed) |
| Astro audit: use Image component on /projects | Fixed (A4, astro:assets + ImageMetadata, webp) |
| "Is this the recommended markdown pipeline?" | Yes — content collections + satteri + shiki (standard; custom hast plugin only adds code-collapse, lazy images, link rels) |
| tl;dr modal "narrow vertical" | Fixed — `fade-in` transform contained `position:fixed`; portal to `body` + book-a-call on card (`ef57e26`) |
| Blog list "make it readable" | Redesign rejected by user → reverted; kept only real big post headings (`ef57e26`) |
| Stack chips look clickable / hero asymmetry | Original chips + resume/book-a-call restored (`8ea670c`) |
| Try Base16 Black Metal palette | Implemented as navbar toggle option (`354f8ec`); gruvbox default; user to review |
| Code quality (senior-dev readable, no AI-slop) | Queued — pass over round-2/3 touched files |

## Next steps

1. [x] Apply A1–A4 → gate → CDP → commit `77fce1e` (done 2026-10-18).
2. [x] AGENTS.md split + opencode.json instructions → commit `0c94aeb` (done 2026-10-18; restart opencode to load).
3. [x] Round-2 fixes (blog li, coding pill, privacy removal, perf batch, dev mocks, dev:reset) → gate → CDP → commit `cc73a75` (done 2026-10-18).
4. [x] Round-3 review fixes (tl;dr portal + book-a-call, big post headings, hero restore, black-metal palette option) → gate → commits `ef57e26` / `8ea670c` / `354f8ec` (done 2026-10-18).
5. [ ] Code-quality reading pass on round-2/3 touched files.
6. [ ] User re-reviews dev (`:8080`, hard refresh; try the navbar palette toggle) → preview deploy via `git push -u origin feat/astro` → smoke og images → delete `legacy/` → merge to `master`.
7. [ ] User-side: AdSense account + `pub-` id (needs ~10–15 posts); Vercel env vars; optional local `.env`.

## Conventions quickref

No code comments. Lowercase UI text. Tailwind only (scoped `<style>` allowed only for JS-created elements). Islands `client:visible` — except empty-SSR components need a placeholder or `client:load`/`client:idle`. Keep StarCounter hardcoded fallbacks. Never touch `master`/push. `legacy/` is read-only until merge. `rel="noopener noreferrer"` on external links. Keep `vyrx_blog_theme` key + 4 themes. Gate (`check` + `lint` + `build`) before any commit; after a config/dep-change gate, `npm run dev:reset` before trusting dev.

## Session log

- 2026-10-18 · opencode · post-review fixes A1–A4 applied on `feat/astro`: A1 footer privacy moved to left group (after IST clock, `text-border` `/`); A2 GitHubCalendar mounted gate via `useSyncExternalStore` (repo pattern; literal useState+useEffect fails react-hooks `set-state-in-effect`), skeleton in SSR + hydration; A3 contributions tabs wrapped in `<Fragment key={tab}>`; A4 16 images `git mv` → `src/assets/projects/`, static imports + `ImageMetadata`, `ProjectCard` uses astro:assets `<Image>`, island receives `.src` strings, only 6 `.mp4` left in `public/projects/`.
- 2026-10-18 · opencode · gate: `check` 0 errors/0 warnings (7 lucide hints) · `lint` 0/0 · `build` green (`.vercel/output/static`, 14 images → optimized webp).
- 2026-10-18 · opencode · CDP (headless Brave): `cdp-test.mjs` 0 hydration/jsxDEV exceptions + 0 console errors; tl;dr modal, projects filters/card modal, gears lightbox, blog lightbox all pass · `cdp-errors.mjs` 0 console errors on home/projects/post.
- 2026-10-18 · opencode · commit: `77fce1e` `fix: post-review — calendar hydration, contributions key, footer privacy, project images via astro:assets`.
- 2026-10-18 · opencode · docs split: AGENTS.md (148→32 lines) now a map over `docs/agents/*.md`; `opencode.json` added with `instructions: ["AGENTS.md", "docs/agents/*.md"]`; restart opencode for sessions to pick it up.
- 2026-10-18 · opencode · post-docs gate re-run: `check` 0 errors/0 warnings (7 lucide hints) · `lint` clean · `build` green.
- 2026-10-18 · opencode · round-2 investigation (headless Brave CDP, 1280×800): coding pill missing → `CodingStatus` island `ssr:true`, empty children; all islands are `display:contents` (rect 0×0) — empty ones have no box for the `client:visible` observer → never hydrate. Blog ragged columns → `.blog-content li { display:flex }`. tl;dr classes + h1 font + inline-code styles verified byte-identical to master. Fixed all of the above; added skeleton placeholder to `CodingStatus`; re-verified: island `ssr:false`, coding button in DOM, api 200 mock, blog lists render cleanly (screenshots home-00/01, nixos-03/06).
- 2026-10-18 · opencode · round-2 perf batch + dev ergonomics (details in "Applied fixes"): prefetch viewport, videos `preload=none`, gears → `src/assets/desktop` webp, unused mp4 deleted, StarCounter fallback, canvas intrinsic attrs, font preload narrowed, `npm run dev:reset`, DEV-only api mocks.
- 2026-10-18 · opencode · round-2 gate: `check` 0 errors/0 warnings (7 lucide hints) · `lint` 0/0 · `build` green (17 optimized images incl. gears webp; `.vercel/output/static`).
- 2026-10-18 · opencode · commit: `cc73a75` `fix: post-review round 2 — blog list layout, coding pill hydration, perf pass, dev mocks` (23 files).
- 2026-10-18 · opencode · round-3 review: tl;dr "narrow vertical" root cause found — hero `fade-in` animation (`animation-fill-mode: both`) leaves a transform, containing `position:fixed` modal in the 280px portrait column; fixed via `createPortal(…, document.body)` in `RecruiterCard.tsx` (rect now 448×428.5 @x=414, matching live) + book-a-call action added. Blog reading redesign (Agent 2) rejected by user ("made it worse") → full revert of `blogMarkdown.mjs`/`blogPosts.ts`/`blog/index.astro`/`blog/[slug].astro`; kept only real big headings (removed `## `/`### ` `::before` markers; h2 1.5rem/2rem margins, h3 1.125rem). Hero experiments (dot stack, boxed stack, quiet links) rejected → restored exactly original via `git checkout cc73a75 -- src/pages/index.astro`. Committed `ef57e26` (hero+tldr+headings), `8ea670c` (hero restore).
- 2026-10-18 · opencode · black-metal palette option: Base16 Black Metal (tinted-theming) mapped onto the gruvbox token set in `global.css`; navbar toggle (`#palette-toggle`, hidden on `/blog`) + `vyrx_palette` persistence; `Layout.astro` pre-paint script + theme-color sync; `GitHubCalendar` rose ramp + `palette-change` live event; blog `dark` reading theme follows the palette (`html[data-palette="black-metal"] [data-reading-theme="dark"]`), `paper`/`sepia`/`nord` stay independent; picker dark swatch recolored to match. CDP-verified (palette-shots + post-probe): gruvbox default unchanged, live toggle, persistence across nav + reload, post under black-metal + paper override, 0 console errors. Commit `354f8ec`.
- 2026-10-18 · opencode · round-3 gate: `check` 0 errors/0 warnings (7 lucide hints) · `lint` 0/0 (fixed two `no-empty` catches in the new inline scripts) · `build` green · `npm run dev:reset` (fresh daemon pid 192724).
