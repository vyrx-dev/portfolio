# astro migration — checklist & agent memory

**status:** IN PROGRESS · **branch:** `feat/astro` · **started:** 2026-10-17 · **owner:** user (vyrx-dev)

> this file is the single source of truth for the SPA → Astro migration.
> **if you are an agent:** read this whole file + `docs/astro-research.md` before touching anything, do only your assigned phase, check off every box you completed, append ONE line to the progress log, commit on `feat/astro`. never rewrite old log lines or uncheck boxes.

---

## 0. agent handoff protocol

1. read this file fully, then `docs/astro-research.md` (verified API snippets — do not re-research, do not fetch docs unless something is missing).
2. your task prompt tells you the phase (P1, P2, …). do that phase only.
3. when done: tick the boxes (`- [x]`), add a progress-log line: `- 2026-10-17 · <agent> · P<N> done: <one sentence> · verify: check/lint/build all pass`.
4. commit on `feat/astro` with message `P<N>: <summary>`. never push, never touch `master`.
5. if blocked: tick nothing, mark the box `- [!]`, add a **BLOCKER** line to §7 and say so in your summary.
6. return a ≤15-line summary. don't paste files into your reply.

---

## 1. why we're migrating (verified 2026-10-17)

the current site is a client-rendered Vite + React SPA. `curl https://heyamit.dev/blog/am-i-still-normal` returns the **same empty HTML shell** as `/` — `<div id="root"></div>`, `<title>amit</title>`, homepage canonical, generic og-image. all content/meta arrive only after 520 KB JS executes.

consequences:

- LLM/agent/curl fetchers get zero content (user req #1).
- social scrapers (X, Discord, WhatsApp, LinkedIn) never run JS → they never see the per-post `Helmet` tags in `legacy/src/pages/BlogPost.tsx:363` → every blog share shows the generic og-image (user req #2).
- `vercel.json` catch-all rewrite `/(.*) → /index.html` → every unknown URL returns 200 (soft 404s).

## 2. research summary (decisions — do not re-litigate)

- **astro 7.4.0** installed in P1 (research §1 notes 7.3.8 is the safer prior minor if 7.4 misbehaves — build is green on 7.4.0, keep it unless a phase hits a 7.4-only bug). cloudflare-acquired team (2026-01), MIT/open governance. content site <2000 urls, no auth/no app → astro over next.js. next.js would work but ships the react runtime everywhere for zero benefit.
- **content collections** = the "built-in blog type thing": typed frontmatter via zod + glob loader, `src/content/blog/*.md` stays exactly where it already is.
- **react islands** (`@astrojs/react`) reuse existing `.tsx` components; only interactive components hydrate. zero JS on content pages.
- **og images**: first image in post body → else build-time generated card (satori + resvg-js endpoint). all og:image tags must exist in static HTML, absolute URLs.
- **adsense on static html is fine**; needs privacy policy, consent CMP (Google's, via AdSense dashboard), `ads.txt`, and ~10–15 quality posts. ads go on blog posts ONLY — `/`, `/projects`, `/gears` stay ad-free for recruiters.
- **vercel**: static output + `@astrojs/vercel` adapter for the 3 API endpoints (`prerender = false`). env vars unchanged: `WAKATIME_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`. details in `docs/astro-research.md`.

## 3. acceptance criteria

| id | requirement | how we verify |
|----|-------------|---------------|
| R1 | content fetchable by URL, no JS | `curl -s http://localhost:8080/blog/<slug>` contains full post text; `grep` on `dist/blog/<slug>/index.html` matches post body |
| R2 | blog share thumbnail = first image of post (fallback: generated card, then site og) | `grep 'og:image' dist/blog/<slug>/index.html` → absolute URL of that post's first body image |
| R3 | AdSense-ready | `/privacy` exists, `public/ads.txt` exists, ad slots render ONLY on `/blog/<slug>` html |
| R4 | seo + fast | per-page `<title>`, canonical, JSON-LD in raw HTML; `/rss.xml` + `sitemap-index.xml` valid; unknown URL → HTTP 404; self-hosted fonts (no fonts.googleapis.com); content pages ship ~0 KB JS |
| R5 | same look, gruvbox terminal | side-by-side dev server vs. current site; allowed upgrades only: shiki syntax highlight (gruvbox tones), self-hosted JetBrains Mono, `astro:assets` image dimensions (CLS), focus states. anything else → ask user |
| R6 | recruiter-friendly | no ads and near-0 JS on `/`, `/projects`, `/gears` |
| R7 | same urls, same domain, same vercel project | `/`, `/projects`, `/blog`, `/blog/<slug>`, `/gears` identical; canonical exactly as today (no trailing slash) |

## 4. hard rules

1. work on `feat/astro` only. `master` is frozen until user approves.
2. `legacy/` is the reference for exact copy, data arrays and markup — read it, never edit it, never delete it (deletion happens in P9 after user says so).
3. don't port our own invented text — copy the real strings from `legacy/`.
4. after any phase: `npm run check && npm run lint && npm run build` → **0 errors, 0 warnings** (AGENTS.md rule).
5. no code comments (AGENTS.md), lowercase UI text, no `meta keywords`, `rel="noopener noreferrer"` on external links.
6. don't modify `AsciiPortrait.tsx` logic (canvas + particle physics) — wrap only. **Superseded 2026-10-19 at user request:** the ascii portrait was removed entirely the same day — `AsciiPortrait.tsx` and `public/ascii-dp.svg` deleted, the hero now uses the original `/avatar.png` image directly. Instruction kept for history.
7. keep the blog theme localStorage key `vyrx_blog_theme` and the 4 reading themes (dark/paper/sepia/nord).
8. don't add new dependencies without noting them in the progress log.
9. no `any` types.

## 5. current → new map

| today (branch master) | after migration | notes |
|---|---|---|
| `src/pages/*.tsx` | → `legacy/src/pages/` then `src/pages/*.astro` | port one by one, keep look |
| `src/components/*.tsx` | same path, imported as react islands | only interactive ones hydrate |
| `src/index.css` | `src/styles/global.css` | theme ported verbatim (P1 moves it) |
| `index.html` head/meta/JSON-LD | `src/layouts/Layout.astro` + per page | per-page canonical/og — fixes R1/R2 |
| `src/data/posts.ts` + `.md` frontmatter | content collections `src/content.config.ts` | `firstImage()`/`firstSentence()` logic → reused for og/desc |
| `scripts/generate-sitemap.mjs` | `@astrojs/sitemap` | `sitemap-index.xml` (update robots.txt) |
| `api/{send,github,coding-status}.ts` | `src/pages/api/*.ts` (`prerender = false`) | same env vars, same response shapes |
| `dev/api-mock.ts` | deleted (astro dev runs real endpoints) | graceful no-key behaviour already in components |
| `vercel.json` catch-all rewrite | removed | real 404s from `src/pages/404.astro` |
| `vite.config.ts`, `main.tsx`, `App.tsx` | → `legacy/` | reference only |
| `public/*` | unchanged | og-image.png + og-image-twitter.png stay as site defaults |

### interactivity inventory (what must hydrate)

| component | type | notes |
|---|---|---|
| ~~`AsciiPortrait.tsx`~~ | removed 2026-10-19 at user request | was: wrap only, don't touch logic — component and `public/ascii-dp.svg` deleted; hero uses `/avatar.png` directly |
| `CodingStatus.tsx` | island `client:visible` | fetches `/api/coding-status` every 120s |
| `OpenSourceContributions.tsx` | island `client:visible` | posts graphql to `/api/github` |
| `StarCounter.tsx` | island `client:visible` | keep hardcoded fallbacks (AGENTS.md) |
| `react-github-calendar` | island `client:visible` | on `/` |
| `RecruiterCard.tsx` | island (opened from `/`) | escape-to-close, modal |
| `Modal.tsx` / `Lightbox.tsx` | islands | used by projects/gear/blog |
| `BlogThemePicker.tsx` | island or vanilla | 4 themes, `data-reading-theme`, keep storage key |
| `NavBar.tsx` | static `.astro` | active link from `Astro.url.pathname`, no JS |
| `Footer.tsx` | static `.astro` + ~10-line inline script | IST clock + back-to-top |
| `Breadcrumbs.tsx` | check usage first | appears unused (only self-reference) → delete in P8 if so |
| `ScrollToTop.tsx` | not needed | astro = real page loads, scroll resets naturally |

## 6. pipeline

### P0 — bootstrap — DONE
- [x] branch `feat/astro` created
- [x] this checklist written
- [x] AGENTS.md points to this file

### P1 — scaffold astro — agent
- [x] latest stable `astro`, `@astrojs/react`, `@astrojs/sitemap`, dev: `@astrojs/check`, `eslint-plugin-astro`, `astro-eslint-parser` installed (pin versions from `npm view` / docs/astro-research.md)
- [x] `astro.config.mjs`: `site: https://heyamit.dev`, `output: "static"`, integrations react+sitemap, tailwind vite plugin, `server.port: 8080`
- [x] `tsconfig.json` → extends `astro/tsconfigs/strict`, `@/*` path kept, jsx react, exclude `legacy`, `dist`
- [x] `src/env.d.ts` created; `eslint.config.js` covers `.astro` files, ignores `legacy/**`
- [x] `src/index.css` → `src/styles/global.css` (verbatim)
- [x] minimal `src/layouts/Layout.astro` + `src/pages/index.astro` placeholder
- [x] vite-era files moved to `legacy/` (index.html, vite.config.ts, main.tsx, App.tsx, ScrollToTop, pages/, data/, dev/, scripts/, tsconfig.*.json). NOT moved: `src/content/blog/*.md`, remaining `src/components/*`, `src/lib/*`, `public/*`
- [x] `.gitignore` += `.astro/`, `.vercel/`
- [x] verify `npm run check && npm run lint && npm run build` + dev smoke on :8080
- **accept:** astro dev serves placeholder, build green, legacy intact

### P2 — design system + shell — agent
- [x] full theme port (`global.css` = legacy `index.css` verbatim incl. reading themes, keyframes, utilities)
- [x] self-hosted JetBrains Mono (300–700 + italic 400) via astro fonts (see research §3), no Google Fonts request
- [x] `Layout.astro`: charset/viewport, title+description props, canonical prop, og/twitter defaults, favicon/manifest links, theme-color, global.css
- [x] `NavBar.astro`, `Footer.astro` (static, exact look)
- [x] verify look vs legacy dev server (manual or screenshot); check/lint/build green
- **accept:** shell renders pixel-parity, raw HTML has nav/footer text, zero JS for nav

### P3 — pages — 3 tasks (can run sequentially or split if agents editorial-disjoint)
- [x] **P3a `src/pages/index.astro`** — hero (AsciiPortrait island), stack, socials, recruiter card trigger, coding status, contributions, experience, github calendar, contact form (→ `/api/send`). copy exact strings from `legacy/src/pages/Index.tsx`. new islands: `ContactForm.tsx`, `GitHubCalendar.tsx`, `RecruiterModal.tsx`
- [x] **P3b `src/pages/projects.astro`** — PROJECTS array, modal + lightbox, StarCounter fallbacks. source: `legacy/src/pages/Projects.tsx`. new: `ProjectCard.astro`, `ProjectsInteractive.tsx`
- [x] **P3c `src/pages/gears.astro` + `src/pages/404.astro`** — CATEGORIES, launchers modal, lightbox. source: `legacy/src/pages/Gear.tsx` + `legacy/src/pages/NotFound.tsx`. new: `GearInteractions.tsx`
- [x] each: `grep` page's key phrase in `dist/**/index.html`, check/lint/build green — orchestrator 2026-10-17: 4 pages built (`/`, `/projects`, `/gears`, 404.html); check 0 err/0 warn (7 hints: lucide `Github` deprecation, pre-existing); lint 0/0; content greps pass; zero `fonts.googleapis.com` refs; islands hydrate on `/` (6 × `client="visible"`)
- **accept:** R1 for static pages, look parity

### P4 — blog system — agent
- [x] `src/content.config.ts`: collection `blog`, glob loader over `src/content/blog`, zod schema (title, date, tags[], excerpt?, readTime?, ogImage?, pinned?) — all 5 existing md files must parse
- [x] `src/pages/blog/index.astro` — list + tech/off-topic filter (island or vanilla), look parity with `legacy/src/pages/Blog.tsx`
- [x] `src/pages/blog/[slug].astro` — markdown render with custom components (h2/h3 anchors `##`/`###`, `▸` lists, blockquote, images→lightbox+lazy), TOC rail scroll-spy, code blocks: copy + collapse >40 lines, theme picker (4 themes)
- [x] shiki syntax highlighting, gruvbox tones (verify theme id in research §7); keep code chrome (card bg, border, radius) close to today
- [x] `/rss.xml` via `@astrojs/rss`
- [x] `astro check` includes `astro sync` for content types — agent 2026-10-18: 10 pages built (5 posts + list + rss); check 0 err/0 warn (7 hints lucide, pre-existing); lint 0/0; R1 grep passes (4 posts); TOC href↔id match on neovim/windows/my-journey; rss = 5 items w/ absolute links; blog post page ships 0 external JS chunks (2 inline scripts ≈4.1KB incl. footer clock); deps added `@astrojs/rss@4.0.19`, `@astrojs/markdown-satteri@0.4.4`; shiki themes `gruvbox-light-medium`/`gruvbox-dark-medium`; research §9 note: `<Content components={...}>` overrides are IGNORED for `.md` in astro 7.4 — all element tweaks (code chrome buttons, img lazy/decoding, external link rel) done via satteri hastPlugin `src/lib/blogMarkdown.mjs` (processor: `satteri({ hastPlugins: [...] })`), component files deleted
- **accept:** `dist/blog/<slug>/index.html` contains full post text (R1), look parity

### P5 — seo + og — agent
- [x] per-page canonical + title/description exactly as today's client-side values
- [x] og:image per post: frontmatter `ogImage` → first body image (absolute url) → generated card. site pages keep `/og-image.png` (+ twitter variant). og:image:width/height only for the site default (omitted on posts); `og:image:alt` = post title
- [x] Layout may need a separate `ogDescription` prop — added (falls back to `description`); distinct legacy og strings restored on `/gears` and `/projects`
- [x] `src/pages/og/[slug].png.ts` build-time card generator (satori + resvg-js; fonts caveat in research §8); `getStaticPaths` for every post
- [x] JSON-LD: ProfilePage+Person+WebSite+project list (copy from `legacy/index.html`) on `/`; `BlogPosting` per post; canonical urls
- [x] `@astrojs/sitemap` configured; robots.txt updated (`sitemap-index.xml`); remove stale `public/sitemap.xml` (was untracked, deleted)
- [x] remove catch-all rewrite from `vercel.json`; `404.astro` returns real 404 (verified `/nope` → HTTP 404 in preview)
- [x] llms.txt listing pages + posts — nice for AI/LLM fetch
- **accept:** R2 + R4 verified via grep on `dist/`

### P6 — api endpoints — agent
- [x] port `api/send.ts`, `api/github.ts`, `api/coding-status.ts` → `src/pages/api/*.ts` with `prerender = false`, same response shapes — plus hardening: send HTML-escapes inputs + 5000-char cap; github now accepts `{filter, after}` and builds the GraphQL query server-side (`OpenSourceContributions.tsx` updated)
- [x] add `@astrojs/vercel` adapter (config per research §4/§11)
- [x] `legacy/api/` archived, `dev/api-mock.ts` dropped; components' graceful fallbacks keep working without keys; vercel analytics + speed insights restored via `inject()` in Layout; `.env.example` added
- [x] `vercel.json` minimal (no rewrites needed for api)
- **accept:** endpoints respond in `astro dev` (clear JSON error when key missing, no crash); build green — verified 2026-10-18: all 3 endpoints return 503 JSON without keys, bad `filter` handled; build 10 routes + 5 og PNGs; API bundled into `.vercel/output/functions/_render.func`
- **NOTE for P8:** static output now lives at `.vercel/output/static/` (not `dist/`) — run greps there

### P7 — adsense-ready — agent
- [x] `/privacy` page (terminal-styled, honest copy; contact = theamit.969@gmail.com unless user says otherwise)
- [x] `public/ads.txt` placeholder (user pastes `pub-XXXX` after account approval)
- [x] `AdSlot.astro` component: renders only when a blog post page passes `ads={true}`; 2 placements (after intro, end of article); single adsbygoogle script in Layout behind the same flag
- [x] manual ads only (no auto-ads) — protects recruiter pages
- **accept:** R3; ad markup absent from `/`, `/projects`, `/gears`, `/blog` built html

### P8 — verification + cleanup — agent
- [x] full gate: check + lint + build
- [x] curl matrix on built output (`'.vercel/output/static/'` — NOT `dist/`): R1, R2, R4 grep checks for every route
- [x] 404 status check; link check; a11y basics (alt, labels, focus)
- [x] bundle report: content pages should be ~0 KB JS; note numbers in log
- [x] if `Breadcrumbs` unused → removed; unused deps pruned (`react-router-dom`, `react-helmet-async`, `react-markdown`, `remark-gfm` if unused)
- **accept:** all R1–R7 pass except user-side actions (AdSense account, deploy)

### P9 — deploy + merge — orchestrator + user
- [ ] user reviews preview deploy (smoke: heyamit.dev paths on preview url, opengraph.xyz, pagespeed)
- [ ] Vercel env vars confirmed: `WAKATIME_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`
- [x] AGENTS.md fully rewritten for astro (setup, structure, rules) — 2026-10-18
- [ ] `legacy/` deleted + final cleanup commit (after user approves preview)
- [ ] merge `feat/astro` → `master` after user OK, then domain deploy
- [ ] user-side (not code): create AdSense account, replace `pub-XXXX`, enable Google CMP, apply once ~10–15 posts exist

## 7. blockers / user actions

- [!] AdSense publisher id (`pub-XXXX`) — needed in `ads.txt` after account approval (user)
- AdSense approval realistically wants ~10–15 quality posts; repo has 5 today (user: content)
- privacy page contact email: default `theamit.969@gmail.com` unless told otherwise
- confirm existing Vercel env vars during P9

## 8. progress log (append-only, newest last)

- 2026-10-17 · orchestrator · P0 done: branch `feat/astro` + this checklist + AGENTS.md pointer · verify: n/a
- 2026-10-17 · research agent · docs/astro-research.md added (13 sections: collections, fonts, endpoints+vercel, sitemap, rss, shiki gruvbox ids, satori OG, assets, 404, adsense) · no code change
- 2026-10-17 · opencode (deepseek-v4.1-flash-free) · P1 done: astro 7.4 scaffold (react islands, tailwind via @tailwindcss/vite, sitemap), strict tsconfig + flat eslint covering .astro, vite-era files git-moved to legacy/, dev smoke ok on :8080 · deps noted: eslint stack bumped (eslint 10, typescript-eslint 8.71, react-hooks 7, globals 17) because eslint-plugin-astro 3.2 requires eslint >=10; fixed StarCounter type-only ReactNode import + CodingStatus mounted flag (useSyncExternalStore) to satisfy astro strict + react-hooks recommended · verify: check/lint/build all pass
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · P2 done: Layout shell (meta/og/twitter defaults, absolute urls, no-trailing-slash canonical, head slot) + static NavBar/Footer (inline IST clock + back-to-top) + self-hosted JetBrains Mono 300–700/italic-400 via astro fonts (3 woff2 in dist/_astro/fonts, zero google requests) · deviation: added `trailingSlash: "never"` to astro.config so `Astro.url.pathname`-based canonical matches legacy slash-free urls; no browser in env → look parity verified via class-token diff (nav 36/36 identical, footer 27/27 + lucide runtime classes) + raw dist html, not screenshot · breadcrumbs confirmed unused (self-reference only) → P8 delete · verify: check/lint/build all pass
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · P5 done: per-post og:image (frontmatter → first body image → generated card, absolute; alt=title, width/height only on site default), satori+resvg build-time cards at `/og/<slug>.png` (1200×630, gruvbox material, boxSizing border-box gotcha), JSON-LD ProfilePage+WebSite+Key Projects on `/` + BlogPosting per post (parses), `ogDescription` prop (gears+projects legacy strings restored), robots→`sitemap-index.xml`, stale untracked `public/sitemap.xml` deleted, `vercel.json` catch-all removed → preview `/nope` = HTTP 404 with 404 page, `/llms.txt` endpoint · deps: satori@0.62.0, @resvg/resvg-js@2.6.2; og fonts = JetBrainsMono-2.304 release ttf (SIL OFL) vendored `src/assets/fonts/og/` (build-only, not in dist) · verify: check 0 err/0 warn + 7 lucide hints, lint 0/0, build 10 pages; all 5 og:image == first body image; 5 PNGs 1200×630 valid magic bytes; sitemap = 4 pages + 5 posts; JSON-LD parsed via node
- 2026-10-17 · orchestrator · P3 done: index/projects/gears/404 ported (3 parallel agents, build centralized) · verify: check 0/0/7 hints, lint 0/0, build 4 pages green, R1 greps pass, no google-fonts refs
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · P4 done: blog via content collections (glob+zod, all 5 posts parse), `/blog` pinned list + tag filter (vanilla), `/blog/[slug]` full static render via satteri hast plugin `src/lib/blogMarkdown.mjs` (astro 7 ignores `<Content components>` for `.md` — research §9 corrected), shiki dual themes `gruvbox-light-medium`/`gruvbox-dark-medium` with `--shiki-dark` override + card bg, TOC scroll-spy + 4-theme picker (`vyrx_blog_theme`) + vanilla lightbox + code copy/collapse (>40 lines), `/rss.xml` · dep: @astrojs/rss · verify: check 0/0, lint 0/0, build 10 pages, R1 phrase greps, TOC href↔id on 3 posts, post pages 0 external JS chunks (~4.1KB inline)
- 2026-10-18 · orchestrator · P6 done: api endpoints + vercel adapter + hardening (finished/verified after the P6 agent was interrupted) · verify: check 0/0/7 hints, lint 0/0, build green (10 routes, 5 og PNGs, rss, llms.txt), endpoints return graceful 503 JSON, static output at `.vercel/output/static`
- 2026-10-18 · orchestrator · P9 partial: AGENTS.md rewritten for astro · remaining: user preview approval → `legacy/` removal + merge → AdSense account
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · P7 done: `/privacy` (lowercase, human copy: vercel analytics cookieless, blog-only adsense + google CMP, resend contact form, data rights) + footer link, `public/ads.txt` placeholder (real record commented), `src/lib/adsense.ts` single switch, `AdSlot.astro` gated (comment marker when off; labeled terminal container + ins/push when on), Layout `ads` prop loads adsbygoogle once, 2 slots in `/blog/[slug]` only; manual ads only, no deps added · verify: check 0 err/0 warn (7 lucide hints), lint 0/0, build green; 5 posts × exactly 2 `adslot: awaiting` markers, zero on `/` `/projects` `/gears` `/blog` `/privacy`; `adsbygoogle` absent from whole static output; temp fake-client build proved enabled path (1 loader + 2 ins/push on posts, none elsewhere) then reverted to empty; `/privacy` canonical + title + sitemap; ads.txt copied to `.vercel/output/static/ads.txt` · enable switch (2 lines): set `ADSENSE_CLIENT = "ca-pub-…"` in `src/lib/adsense.ts` + uncomment/paste the seller line in `public/ads.txt`
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · P8 done: all R1–R7 verified on `.vercel/output/static` (R1 phrase greps pass for /, /projects, /gears, /blog + all 5 posts; R2 all 5 og:image = absolute first body image + 5 fallback `/og/<slug>.png` exist; R3 exactly 2 `adslot: awaiting` per post, 0 elsewhere, `adsbygoogle` absent, `/privacy` + `ads.txt` present; R4 title+canonical on all 11 pages (canonicals byte-identical to legacy), rss 5 items valid XML, sitemap-index→sitemap-0 (9 urls) valid, robots→sitemap-index, llms.txt present, 0 `fonts.googleapis.com` refs; R7 routes = / + /projects + /blog + 5 posts + /gears + /privacy + 404 only, no strays); 404 via `npx serve .vercel/output/static` → `/nope` HTTP 404 + 404 body, `/` + post 200, server killed; linkinator 60/60 links 200; a11y: all 43 imgs have alt, lang="en" everywhere, 0 unlabeled icon-buttons (added labels to gears carousel dots), global `:focus-visible` terminal ring added + removed 4 stale `outline-none` suppressions; bundle: home 15 chunks/236,372 B, projects 10/200,809 B, gears 7/199,977 B, blog + post pages **0 external JS** (inline 4.6 KB / 8.1 KB); pruned deps `react-router-dom`, `react-helmet-async`, `react-markdown`, `remark-gfm` + helmet overrides entry after deleting dead `Breadcrumbs.tsx` + `NavBar.tsx` (legacy CSS utilities still scanned by tailwind until P9 deletes `legacy/`); no blockers · verify: check 0 err/0 warn (7 lucide hints), lint 0/0, build green after pruning
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · post-review fixes A1–A4: footer privacy moved to left group (after clock, `text-border` slash), GitHubCalendar mounted gate via `useSyncExternalStore` (hydration mismatch gone; useState+useEffect fails react-hooks `set-state-in-effect`), contributions tabs wrapped in `<Fragment key={tab}>`, project images `git mv` → `src/assets/projects/` with static imports + `ImageMetadata` + astro:assets `<Image>` in ProjectCard (16 moved, 14 optimized to webp; videos stay in `public/projects/`; island receives `image.src` strings) · verify: check 0 err/0 warn (7 lucide hints), lint 0/0, build green (`.vercel/output/static`), headless Brave CDP 0 hydration/jsxDEV + 0 console errors, tl;dr/project-filter/card modal/lightbox checks pass
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · post-review round 2: coding pill root cause — empty-SSR islands never hydrate with client:visible (host display:contents → no box → IntersectionObserver never fires; silent); fixed via same-size placeholder skeleton (GitHubCalendar pattern) · blog list layout — `.blog-content li` was display:flex (inline children became flex items → ragged columns) → block + absolute `▸` marker · footer privacy link removed entirely (page kept unlinked for AdSense) · IST clock now wall-clock-minute aligned · contributions show-more chevron transition removed · perf: videos preload=none (−9.6 MB eager), unused tanuj mp4 deleted, gears → src/assets/desktop + getImage webp (−5.2 MB), StarCounter failed-state fallback, AsciiPortrait canvas intrinsic 480, font preload narrowed, astro prefetch viewport · dev: `npm run dev:reset` (astro dev daemon + shared node_modules/.vite poisoned by prod-mode check/build after config changes) + DEV-only api mocks (src/lib/devMocks.ts) · verify: check 0 err/0 warn (7 lucide hints), lint 0/0, build green; CDP 0 console errors, coding pill hydrates + renders, mock PRs render, blog lists + code collapse verified in screenshots
- 2026-10-18 · opencode (deepseek-v4.1-flash-free) · review round 3: tl;dr modal "narrow vertical" root cause — hero `fade-in` wrapper (`animation … both`) leaves a transform, containing `position:fixed` in the 280px portrait column; fix = `createPortal(…, document.body)` in `RecruiterCard.tsx` + "book a call" added to the card action row (`ef57e26`) · blog reading redesign (agent) rejected by user → **fully reverted** (`blogMarkdown.mjs`, `blogPosts.ts`, `blog/index.astro`, `blog/[slug].astro` back to baseline); kept only real big headings — removed `content: "## "`/`"### "` `::before` markers, h2 1.5rem/600 + 2.5rem margins, h3 1.125rem/600 (`ef57e26`) · hero restored exactly as original via `git checkout cc73a75 -- src/pages/index.astro` (`8ea670c`) · Base16 Black Metal palette option (`354f8ec`): token overrides under `html[data-palette="black-metal"]` + navbar toggle (`vyrx_palette` persistence, hidden on `/blog`) + pre-paint script & theme-color sync in Layout + `GitHubCalendar` live recolor via `palette-change` + blog `dark` reading theme follows the palette (paper/sepia/nord independent; picker dark swatch recolored) · verify: check 0 err/0 warn (7 lucide hints), lint 0/0 (fixed two `no-empty` empty catches in the new inline scripts), build green; CDP: gruvbox unchanged, toggle live-swaps (bg #000, nav/calendar `#dd9999`), persists across nav + reload, post page under black-metal verified incl. paper override, 0 console errors · shiki code blocks keep gruvbox colors under black-metal (known limitation)
