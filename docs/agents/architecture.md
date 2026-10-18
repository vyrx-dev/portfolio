# Architecture

Repo layout, setup, build/deploy, and dev-environment gotchas — read before large changes or when the dev server misbehaves.

## Setup

```bash
npm install
npm run dev      # astro dev on :8080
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
src/lib/              → blogTheme, blogPosts, blogMarkdown, adsense
src/assets/fonts/og/  → build-only og fonts (not shipped)
public/               → static assets (projects/, blog/, icons/, og-image.png, resume.pdf, ads.txt, robots.txt)
docs/                 → astro-migration.md + astro-research.md (migration history — read before large changes)
legacy/               → pre-Astro SPA reference code — do not edit; removed after the migration is merged
```

## Gate

Before any commit: `npm run check && npm run lint && npm run build` → 0 errors, 0 warnings.

Build output goes to `.vercel/output/static/` (NOT `dist/`, Vercel adapter).

## Dev Interactivity Dies → Clear Vite Dep Cache

- Symptom: all islands dead (buttons, modals, lightboxes, blank canvas, infinite shimmer), console shows `_jsxDEV is not a function` / `[astro-island] Error hydrating`.
- Cause: `node_modules/.vite/deps` prebundled in production mode gets reused; `NODE_ENV` is not part of the cache hash.
- Fix: `npx astro dev stop && rm -rf node_modules/.vite && npm run dev`.

## Local Env

No `.env` locally → `/api/coding-status` badge hidden and `/api/github` empty state are EXPECTED (keys live in Vercel env). For local parity add `WAKATIME_API_KEY` / `GITHUB_TOKEN` to `.env`.

## GitHub Stars

Star counts are fetched client-side using the `StarCounter` component:

- Uses the public unauthenticated GitHub REST API.
- On rate limits (60/hr/IP) or failures it silently falls back to the hardcoded fallback strings.
- Never remove the hardcoded fallbacks in `projects.astro` / `index.astro`.
