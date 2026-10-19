# Architecture

Repo layout, setup, build/deploy, and dev-environment gotchas — read before large changes or when the dev server misbehaves.

## Setup

```bash
npm install
npm run dev      # astro dev on :8080 (background daemon)
npm run dev:reset # dev server misbehaving — clean vite cache + restart (see below)
npm run build    # astro build → .vercel/output (Vercel adapter output)
npm run check    # astro check — type diagnostics
npm run lint     # eslint — must pass with 0 errors AND 0 warnings
```

Note: `astro preview` does not work with the Vercel adapter. To test the built output, serve `.vercel/output/static/` with a static server or use `vercel dev`.

## Repo Layout

```
src/pages/            → routes: index, projects, gears, blog/index, blog/[slug], privacy, 404
src/pages/api/        → server endpoints (prerender = false): send, github, coding-status
src/pages/og/         → build-time generated og cards, [slug].png.ts
src/pages/rss.xml.ts  → RSS feed
src/pages/llms.txt.ts → llms.txt for AI/LLM fetchers
src/layouts/          → Layout.astro (head/meta/og/canonical + NavBar/Footer shell)
src/components/       → .astro statics + .tsx islands (AsciiPortrait, CodingStatus, OpenSourceContributions, StarCounter, ContactForm, RecruiterModal, ProjectsInteractive, GearInteractions, AdSlot, …)
src/content/blog/     → markdown posts
src/content.config.ts → blog collection schema (zod)
src/lib/              → blogTheme, blogPosts, blogMarkdown, adsense, devMocks
src/assets/fonts/og/  → build-only og fonts (not shipped)
public/               → static assets (projects/, blog/, icons/, og-image.png, resume.pdf, ads.txt, robots.txt)
docs/                 → astro-migration.md + astro-research.md (migration history — read before large changes)
legacy/               → pre-Astro SPA reference code — do not edit; removed after the migration is merged
```

## Gate

Before any commit: `npm run check && npm run lint && npm run build` → 0 errors, 0 warnings.

Build output goes to `.vercel/output/static/` (NOT `dist/`, Vercel adapter).

## Dev Server (astro daemon)

`astro dev` runs as a background daemon. `npm run dev` spawns it if absent, otherwise delegates to the running one; manage it with `npx astro dev status|stop|logs`.

## Dev Interactivity Dies → `npm run dev:reset`

- Symptom: all islands dead (buttons, modals, lightboxes, blank canvas, infinite shimmer), console shows `_jsxDEV is not a function` / `[astro-island] Error hydrating`.
- Cause: `node_modules/.vite/deps` is shared between dev and production tooling. `astro check` / `astro build` prebundle it with production `NODE_ENV` (not part of the cache hash); after a vite-config or dependency change, a gate run can poison the running daemon's cache.
- Fix: `npm run dev:reset` (`astro dev stop; rm -rf node_modules/.vite && astro dev`). Re-run it after any vite-config/dependency change that was followed by a gate run.

## Hydration Rules

- Islands use `client:visible`, but the island host is `display: contents` — an island whose component renders `null` on the server has no layout box, its IntersectionObserver never fires, and it never hydrates (silent: no console error).
- Components that can render empty must either emit a same-size placeholder on the server (`GitHubCalendar`, `CodingStatus`) or use `client:load`/`client:idle`.

## Palettes

Default palette is Base16 Black Metal (shipped as `data-palette="black-metal"` on `<html>` in `Layout.astro`; background `#000000` (true base00), card `#141414`). Gruvbox is the alternative, picked via the single swatch toggle in the **navbar**, pinned right after the `gears` link (`[data-palette-toggle]` in `NavBar.astro`, sibling outside the scrollable links container, hidden on `/blog`, click toggles). Token source of truth: `@theme` (gruvbox) + the `html[data-palette="black-metal"]` override block in `src/styles/global.css`:

- Black-metal overrides cover tokens plus selection, scrollbar, terminal glow, and a `[data-reading-theme="dark"]` scope so blog posts follow the palette — `paper`/`sepia`/`nord` reading themes stay independent.
- Choice persists in `localStorage` `vyrx_palette` (`"gruvbox"` restores gruvbox; anything else = black-metal default); a pre-paint `is:inline` script in `Layout.astro` applies it and syncs the `theme-color` meta.
- `GitHubCalendar.tsx` recolors live via the `palette-change` event (`CALENDAR_THEMES`).
- The navbar swatch toggle syncs button bg/dot/title + `theme-color` and dispatches `palette-change` from NavBar's inline script. Keep it OUTSIDE the links `overflow-x-auto` container and avoid transform-based hover on it (the original two-dot picker was clipped there — "half cut at top"). `scrollbar-none` is still used by the navbar links and is a custom utility defined in `global.css` `@layer utilities` (Tailwind v4 does not ship it). History: footer placement was tried for one revision on 2026-10-19, reverted same day at user request.
- Accents under black-metal must stay faithful to the official base16 values (`#5f8787` red slot, `#aaaaaa` orange/aqua, `#a06666` yellow, `#888888` blue, `#999999` purple, `#dd9999` terminal) — an invented "dusty" set was tried and reverted at user request.
- Shiki output is build-time gruvbox; under black-metal the dark token colors are remapped with scoped CSS custom-property overrides (`--shiki-dark`, mapping table in `PROGRESS.md` → Critical knowledge).

## Blog Markdown Cache

The content-collections store (`.astro/data-store.json` in dev; `node_modules/.astro/data-store.json` for builds) caches rendered markdown. After editing the render pipeline (`src/lib/blogMarkdown.mjs`), restart the daemon (`astro dev stop; astro dev`) or delete the store — otherwise posts keep rendering with the old pipeline.

## Blog Images

Post images live in `src/content/blog/**` (next to the markdown) and must be referenced with **relative** paths (`![alt](./neovim-1.webp)`) — the satteri pipeline only optimizes local relative images. Build output is `/_astro/*.webp` with width/height + lazy/async. The post `og:image` resolves the first body image through astro:assets (`LOCAL_IMAGES` glob + `getImage()` in `blog/[slug].astro`, absolute `/_astro/...` URL); posts without body images fall back to the generated `/og/<slug>.png` card.

## Local Env & Dev Mocks

No `.env` locally. When keys are absent in dev, API routes serve fake sample data from `src/lib/devMocks.ts` (`import.meta.env.DEV` branches only — production builds untouched):

- `/api/coding-status` → sample status (obviously fake: brainfuck/cobol, 99 hrs)
- `/api/github` → sample PRs (basecamp/omarchy, ViscousPot/GitSync, bjarneo/\*)

Real keys live in Vercel env: `WAKATIME_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`.

## GitHub Stars

Star counts are fetched client-side using the `StarCounter` component:

- Uses the public unauthenticated GitHub REST API.
- On rate limits (60/hr/IP) or failures it silently falls back to the hardcoded fallback strings.
- Never remove the hardcoded fallbacks in `projects.astro` / `index.astro`.
