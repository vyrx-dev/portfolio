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

Default palette is gruvbox (token source of truth: the `@theme` block in `src/styles/global.css`). A Base16 Black Metal option can be toggled from the navbar (`#palette-toggle` in `NavBar.astro`; hidden on `/blog` pages):

- `html[data-palette="black-metal"]` overrides the tokens (plus selection, scrollbar, terminal glow, and a `[data-reading-theme="dark"]` scope so blog posts follow the palette — `paper`/`sepia`/`nord` reading themes stay independent).
- Choice persists in `localStorage` `vyrx_palette`; a pre-paint `is:inline` script in `Layout.astro` applies it and syncs the `theme-color` meta.
- `GitHubCalendar.tsx` recolors live via the `palette-change` event (`CALENDAR_THEMES`).
- Shiki code blocks keep their build-time gruvbox colors under black-metal (known limitation).

## Blog Markdown Cache

The content-collections store (`.astro/data-store.json` in dev; `node_modules/.astro/data-store.json` for builds) caches rendered markdown. After editing the render pipeline (`src/lib/blogMarkdown.mjs`), restart the daemon (`astro dev stop; astro dev`) or delete the store — otherwise posts keep rendering with the old pipeline.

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
