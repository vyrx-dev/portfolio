# PROGRESS.md

> Living state file — update after every checklist item / fix. Read together with `docs/astro-migration.md` (phase checklist + history) and `docs/astro-research.md` (verified API notes).

## What this is

Astro migration of heyamit.dev (portfolio + blog). Branch `feat/astro`, `master` frozen until user approval. Goal: static HTML content, per-post og images, AdSense-ready blog, identical design. Phases P0–P8 complete + verified; rounds 2–3 of user review applied + verified 2026-10-18; P9 (preview/merge) waiting on user. AGENTS.md split into focused files under `docs/agents/` (style, architecture, blog, api-endpoints, adsense, customization), auto-loaded via `opencode.json` `instructions` globs.

## Current status (2026-10-19 — round-3.5 final + blog images, UNCOMMITTED batch)

Round-3 (committed): tl;dr portal fix + book-a-call (`ef57e26`), big post headings, hero restored (`8ea670c`), black-metal palette option (`354f8ec`), docs (`75f04ab`).

Round-3.5 (user follow-up): black-metal is the **default** (`501708c`); blog readability pass (`59b3e44`); nav dots fix + bg softening + shiki remap + dot picker (`d521382`). Everything after `d521382` is **uncommitted** (this batch):

- **Palette toggle**: single swatch button mirroring the blog reading-theme picker (`h-4 w-4`, border + ring `--color-terminal`, inner `h-1 w-1` dot, no hover) — moved back to the **navbar**, pinned at the right edge AFTER `gears` (`NavBar.astro`, sibling outside the scrollable links so the phone view can't clip it; hidden on `/blog`). A one-revision footer placement was reverted same day.
- **Colors**: user "really likes the og base16 black metal" → the invented dusty accent set was REVERTED; black-metal accents are the faithful base16 mapping (`red #5f8787`, `orange #aaaaaa`, `yellow #a06666`, `aqua #aaaaaa`, `blue #888888`, `purple #999999`). Background = true base00 `#000000` (user request) across token, reading-theme dark scope, scrollbar track, `theme-color` meta, toggle script.
- **Stack**: the floating `~/stack` pane was rejected ("overlapping … show it like normally like before") → pane + `STACK_ROWS` deleted; original bordered chips now at ALL breakpoints (`STACK_GROUPS` data → `STACK_FLAT`, hover `border-current/20`).
- **hire.me**: the "highlight box when typing" was the missing `outline-none` on the 3 fields (restored from master); the email-click highlight stays (master behavior; window `hire-highlight` event removed because its only dispatcher is gone, the `a[href="#hire"]` document listener handles it); send button is plain text like the blog copy button.
- **tl;dr card**: resume/email/book-a-call action row removed (redundant with the home page); its `onEmailClick` plumbing deleted from `RecruiterCard`/`RecruiterModal`.
- **Blog images**: `public/blog/**` (20 files) → `src/content/blog/**` (`git mv`), markdown refs now relative (`./neovim-1.webp`); satteri + astro:assets optimize them at build (`/_astro/*.webp` + width/height + `loading="lazy"`/`decoding="async"`); og:image = first body image resolved via `LOCAL_IMAGES` glob + `getImage()` in `[slug].astro`, generated `/og/<slug>.png` fallback kept.

Gate green 2026-10-19 (check 0/0 + 7 hints, lint 0/0, build green; `dev:reset` pid 13508). CDP-verified (`verify-nav-final.mjs`): toggle 16×16 after `gears`, outside the scrollable links, no nav/links overflow at 320/390/1280, bg `rgb(0,0,0)`, theme-color `#000000`, flip dot rose↔gruvbox-green + persists; neovim post imgs optimized (`/_image` in dev, `/_astro/*.webp` in build) with width/height/loading/decoding, og:image absolute via `getImage()`; 0 console errors. Committed `1540154`.

**Toggle feedback (historical → all fixed):** the old two-dot picker looked "shaky and half cut at top" + phantom scrollbar — dots were inside the `overflow-x-auto` links container (`hover:scale-110` clipped) and `scrollbar-none` was undefined. Fixed in `d521382` (outside container, border-color hover, utility defined). The single-swatch toggle then went through 18px → 16px and finally MOVED TO THE FOOTER (2026-10-19) because the navbar got too busy.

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

### Palette toggle — pitfalls (fixed)
The single swatch toggle (`[data-palette-toggle]`, click swaps black-metal ↔ gruvbox) lives in the **navbar**, pinned right AFTER the `gears` link (`NavBar.astro`), hidden on `/blog` (blog has its own reading-theme picker). Inline script lives in NavBar's `<script is:inline>`; it syncs the button bg/dot/title + `theme-color` meta + dispatches `palette-change`. Keep it outside the links `overflow-x-auto` container and avoid transform-based hover on it — the original two-dot version inside that container got clipped ("half cut at top") and made the container scrollable. Placement history: right cluster → footer (brief experiment) → back to right edge after `gears` (2026-10-19). `scrollbar-none` is still used by the navbar links and is a custom utility defined in `global.css` (Tailwind v4 doesn't ship it) — never rely on it being built in.

### No invented palette colors
Under black-metal every accent must come from the official Base16 Black Metal values (`#5f8787`, `#aaaaaa`, `#a06666`, `#dd9999`, `#888888`, `#999999`, `#737373`, bg `#000000`, card `#141414`, border `#262626`). A "dusty muted" invented set (`#ad7373` etc.) was tried and reverted at user request — the monochrome + muted-red/teal look IS the scheme; color variety is the gruvbox side of the toggle. Duplicates are correct: `aqua` and `orange` both = `#aaaaaa` per base16 spec.

### Blog images + og:image pipeline
Images live in `src/content/blog/**` next to the posts and are referenced RELATIVELY in markdown (`./neovim-1.webp`, `./myjourney/x.jpg`) — satteri (`@astrojs/markdown-satteri`) collects local image paths and astro's vite-plugin-markdown replaces them with processed assets. Absolute/public paths (`/blog/x.png`) are NOT processed (that was the audit complaint: unoptimized + no dimensions). Build output: `/_astro/<name>.<hash>.webp` + `width`/`height` + `loading="lazy"` + `decoding="async"` (the latter two also set by the `blogMarkdown.mjs` hast plugin). og:image in `blog/[slug].astro` resolves the first body image via `import.meta.glob("/src/content/blog/**/*.{png,jpg,jpeg,webp,avif}", { eager: true })` + `getImage()` → absolute `https://heyamit.dev/_astro/...` URL; posts without body images fall back to the generated `/og/<slug>.png` card. `getOgImagePath`/`firstImage` in `blogPosts.ts` still handle frontmatter `ogImage` (none currently used).

### Shiki colors under black-metal (build-time vs client palette)
Shiki themes are baked at build; the palette is a client-side attr, so gruvbox-dark token colors are remapped with CSS custom-property overrides (scoped `html[data-palette="black-metal"] [data-reading-theme="dark"] .blog-code span[style*="--shiki-dark:#XXXXXX" i] { --shiki-dark: <black-metal> !important }` — `i` flag needed because shiki emits mixed-case hex). Mapping (gruvbox-dark → black-metal): `#ebdbb2→#c1c1c1`, `#a89984→#999999`, `#928374→#737373`, `#b8bb26→#dd9999` (strings), `#fb4934→#dd9999` (keywords), `#fabd2f→#a06666` (types), `#d3869b→#999999` (numbers), `#8ec07c→#aaaaaa` (functions), `#83a598→#888888`. Gruvbox palette keeps original colors (remap is scoped). The full emitted hex set was extracted from `.vercel/output/static/blog/*/index.html`.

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
| Astro audit: unoptimized blog images / missing loading | Fixed — `public/blog/**` → `src/content/blog/**` with relative refs, satteri + astro:assets emits `/_astro/*.webp` (width/height/lazy/async); og:image via `getImage()` |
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
5. [x] Nav palette dots fixed (moved outside scroll container, no scale, `scrollbar-none` utility defined) + round-3.5 batch committed `d521382` (done 2026-10-18; CDP-verified, 0 console errors). Dot position still open to user preference.
6. [x] Toggle placed at navbar right edge after `gears` (single 16px swatch, outside scroll container, hidden on `/blog`; footer move reverted); stack back to chips everywhere (pane removed); black-metal accents restored to faithful base16 (dusty set reverted); bg → true base00 `#000000`; hire.me `outline-none` + plain-text send; tl;dr card action row removed; blog images → `src/content/blog` + astro:assets pipeline + og:image via `getImage()` — gate green 2026-10-19 (uncommitted at time of writing).
7. [ ] CDP verify footer toggle + optimized post images on `:8080` → commit this batch.
8. [ ] ASCII eye feature (hancore.dev style: blinks + cursor tracking) replacing `AsciiPortrait` — research done (hancore `watch.js`: upper 0.47/lower 0.37/iris 0.33/reach 0.5/rise 0.14; blink ~170ms sine; next blink 2600–6400ms; fine-pointer media query; track when pointer recent). Implement as a React canvas island (follow `AsciiPortrait` patterns: `client:visible`, intrinsic canvas size, touch handling) + recolor on `palette-change`.
9. [ ] Code-quality reading pass on round-2/3 touched files.
10. [ ] User re-reviews dev (`:8080`, hard refresh; footer toggle + post pages) → preview deploy via `git push -u origin feat/astro` → smoke og images → delete `legacy/` → merge to `master`.
11. [ ] User-side: AdSense account + `pub-` id (needs ~10–15 posts); Vercel env vars; optional local `.env`.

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
- 2026-10-18 · opencode · round-3.5 part 2 (uncommitted at session end): bg softened #000000→#0a0a0a (card/secondary/muted #141414, border #262626, scrollbar #0a0a0a/#262626/#383838, reading-theme dark scope + picker swatch + theme-color meta/scripts updated); shiki dark colors remapped to black-metal via scoped `--shiki-dark` overrides (mapping in Critical knowledge); navbar palette toggle rebuilt as two dot swatches (`data-palette-option`, mirrors the blog reading-theme picker; `sync()` handles aria-pressed + ring classes + theme-color). Gate green 17:01, `dev:reset` (pid 200650), CDP final-verify: default = black-metal bg rgb(10,10,10) + theme-color #0a0a0a + black dot ringed; gruvbox click → rgb(13,14,15) + #0d0e0f + persists; post code spans black-metal colors (rose 187 etc.) while gruvbox shows original gruvbox hexes; 0 console errors. THEN user feedback on the dots: position disliked, "shaky and half cut at top", phantom scrollbar on hover → fix plan logged in Critical knowledge (move outside `overflow-x-auto`, drop scale, define missing `scrollbar-none`), NOT yet applied; commit of this batch still pending.
- 2026-10-18 · opencode · user follow-up: black-metal made the **default** palette (`data-palette="black-metal"` on `<html>`; stored `"gruvbox"` switches back; `theme-color` #000000 default) — commit `501708c`; blog readability pass — headings h2/h3 now `--color-terminal` (rose/green), links always underlined (70% decoration, no hover change), inline code `--color-terminal-orange` chip + border (per-theme tokens added for paper/sepia/nord/black-metal), body 15px/1.75 + looser margins — commit `59b3e44`. CDP-verified: fresh profile = black-metal (bg #000, label, theme-color, rose calendar), toggle → gruvbox live + persists on reload; post h2 24px rose, p 15px/26.25px, link underline `oklab(…/0.7)` unchanged on hover, code #aaaaaa on #121212 chip; 0 console errors. Remaining caveat: shiki code blocks keep gruvbox colors under black-metal.
- 2026-10-18 · opencode · dots bug fixed: root causes were (1) dots inside the links `overflow-x-auto` container + `hover:scale-110` → clipped "half cut" + shaky, (2) `scrollbar-none` used but never defined (Tailwind v4 doesn't ship it) → phantom scrollbar. Fix: dots moved outside the scroll container (`shrink-0 pl-3 border-l`), scale hover → border-color hover via scoped `<style>`, `.scrollbar-none` utility added in `global.css`. Gate green 17:05 (0/0, 7 hints), `dev:reset` (pid 202132), CDP `verify-nav.mjs`: transform `none`, no container overflow at 1280/560, inactive hover border `#999999`, toggle swaps states + theme-color `#0a0a0a`↔`#0d0e0f`, 0 console errors; header screenshots clean. Commit `d521382` (bg softening + shiki remap + dot picker + fix). Dot position still open to user preference.
- 2026-10-19 · opencode · blog images moved to `src/content/blog/` with relative refs; `[slug].astro` og:image now resolves the first body image through `astro:assets` (`LOCAL_IMAGES` glob + `getImage`) with `getOgImagePath` as fallback. Gate green (`check` 0/0/7 hints, `lint` 0/0, `build` green); built post imgs are `/_astro/*.webp` with width/height/lazy/async, og:image absolute + files exist; `dev:reset` (pid 11178). Uncommitted.
- 2026-10-18 · opencode · round-3.5 part 3 (uncommitted, commit still pending): single dot palette toggle in navbar (ring removed, hover now `--color-muted-foreground`); stack chips replaced with dot-separated tinted terminal line (17 items · 16 dots, per-item colors kept, `.fade-in` + `animation-delay` 30ms stagger 0.14s→0.62s, hover `brightness-125`); black-metal accent tokens desaturated to dusty muted set (red `#ad7373`, orange `#b0926f`, yellow `#b3a375`, aqua `#85a795`, blue `#8595a8`, purple `#a28aa8`); send button restyled neutral to match resume button. Gate green 17:18 (`check` 0/0/7 hints, `lint` 0/0, `build` green), `dev:reset` (pid 206357), CDP `verify-round35.mjs` @1280×800: 17 stack items + 0 old chips + 16 dots, all computed colors match (go/docker aqua → vercel #c1c1c1), delays 0.14s/0.62s, opacity 1 after load; toggle count 1, no `ring-` class, black-metal→gruvbox dot rgb(184,197,114) + theme-color `#0d0e0f`, click back → black-metal stored; send btn disabled border rgb(38,38,38) text rgb(153,153,153); 0 console errors; shots `stack-02-new` / `nav-04-toggle` / `hire-04-button`.
- 2026-10-19 · opencode · round-3.5 final + blog images (`1540154`): toggle at navbar right edge after `gears` (16px swatch, sibling outside the scrollable links; footer experiment reverted; hidden on `/blog`); stack back to original bordered chips at all breakpoints (floating `~/stack` pane + `STACK_ROWS` removed); black-metal accents restored to faithful base16 (dusty set reverted) + bg = true base00 `#000000` (token, reading-theme scope, scrollbar, theme-color, toggle script); hire.me got master's `outline-none` back ("highlight box when typing"), plain-text send (copy-btn style), tl;dr card lost its resume/email/book-a-call row (+`onEmailClick` plumbing deleted, `a[href="#hire"]` listener kept); blog images `public/blog/**` → `src/content/blog/**` with relative refs, satteri/astro:assets optimization, og:image via `LOCAL_IMAGES` glob + `getImage()`. Gate 0/0 + 7 hints, lint 0/0, build green; CDP `verify-nav-final.mjs` 0 console errors; screenshots `nav-final-phone` / `nav-final-desktop`.
