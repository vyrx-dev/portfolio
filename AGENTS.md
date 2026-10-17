# AGENTS.md

> **migration in progress:** this repo is being ported from a Vite SPA to Astro on branch `feat/astro`. before doing anything, read `docs/astro-migration.md` (single source of truth + checklist) and `docs/astro-research.md` (verified API snippets). this file will be rewritten for Astro in phase P9.

This file provides instructions for AI coding agents working on this repository.

## Project Overview

Terminal-themed developer portfolio built with React 19, TypeScript, Tailwind CSS v4, and Vite 7. Deployed on Vercel with serverless edge functions. Uses Gruvbox Material Dark colorscheme.

## Setup

```bash
npm install
npm run dev       # starts dev server on :8080
npm run build     # production build
npm run lint      # eslint check — must pass with 0 errors AND 0 warnings
```

## Code Style

- TypeScript strict mode, no `any` types
- Functional components only, no class components
- Tailwind CSS for styling — no inline styles, no CSS modules
- Lowercase text throughout the UI (matches terminal aesthetic)
- Component files use PascalCase, data/utility files use kebab-case
- Co-locate page-specific data arrays inside the page file
- Keep descriptions human-sounding — no corporate speak, no AI slop

## Architecture

```
src/pages/       → full page components (Index, Projects, Blog, BlogPost, Gear, NotFound)
src/components/  → shared components (NavBar, Footer, AsciiPortrait, etc.)
api/             → Vercel serverless edge functions
dev/api-mock.ts  → local dev mock for all API endpoints
public/          → static assets organized by context (projects/, desktop/, icons/, etc.)
```

## When Someone Clones This Repo

If a user has cloned or forked this repo and asks you to help them customize it, **start by collecting their information before making any changes.** Ask them ALL of the following in one message:

### Required Information

```
1. What's your name?
2. What's your username / handle?
3. What do you do? (e.g. "frontend dev", "mobile dev", "designer")
4. Social links:
   - GitHub URL
   - Twitter/X URL
   - LinkedIn URL
   - Any others (Medium, Reddit, etc.)
5. List your projects (for each one):
   - Name
   - One-line description
   - Tech stack
   - GitHub link
   - Live demo link (if any)
   - Do you have a screenshot/video? (if yes, where is it?)
6. Do you have blog posts? If yes:
   - Title, date, URL, and a short summary for each
7. What's your current focus? (for the "building" section in the tl;dr card)
8. What are you learning right now?
9. What book are you reading?
10. Do you have a resume PDF?
11. Do you have an OG image (1200×630) for link previews?
12. Color scheme preference — keep gruvbox or change?
```

### Then Apply Changes In This Order

1. **Identity** — Update `index.html` (name, title, meta descriptions, JSON-LD Person schema, sameAs social links, knowsAbout skills)
2. **Hero section** — `src/pages/Index.tsx` (name, subtitle, STACK array, SOCIALS array)
3. **Projects** — `src/pages/Projects.tsx` (PROJECTS array), add images to `public/projects/<name>/`
4. **tl;dr card** — `src/components/RecruiterCard.tsx` (all sections are hardcoded text)
5. **Blog** — add markdown files to `src/content/blog/` (`<slug>.md` with `title`, `date`, `excerpt` frontmatter), or remove the blog if none
6. **Gears** — `src/pages/Gear.tsx` (CATEGORIES array, or remove the page if they don't want it)
7. **Contributions** — `src/pages/Index.tsx` (CONTRIBUTIONS array — remove if none)
8. **Experience** — `src/pages/Index.tsx` (EXPERIENCE array)
9. **SEO** — Update `public/robots.txt` sitemap URL and `scripts/generate-sitemap.mjs` domain, plus `public/manifest.json`
10. **Assets** — Replace `public/og-image.png`, `public/avatar.png`, favicon in `public/icons/`, resume in `public/resume.pdf`

If the user has fewer projects than the template, remove extras from the PROJECTS array — the grid layout handles any count automatically. Same for blog posts, contributions, and experience entries.

### Verification

After all changes, always run:
```bash
npm run build    # must succeed with no errors
npm run lint     # must show 0 errors, 0 warnings
```

## API Endpoints

All serverless functions are in `api/`:
- `api/send.ts` — contact form (Resend email)
- `api/coding-status.ts` — live coding status via WakaTime API (shows online/offline, project, language, time coded today)

Mock versions for local dev are in `dev/api-mock.ts`.

### WakaTime Setup

The coding status badge requires a WakaTime API key:
1. Install the [WakaTime plugin](https://wakatime.com/neovim) for your editor
2. Get your API key from [wakatime.com/api-key](https://wakatime.com/api-key)
3. Add `WAKATIME_API_KEY` to your Vercel project environment variables
4. The badge hides itself automatically if no API key is configured

### GitHub Token Setup

The Open Source Contributions section fetches data using a GitHub Personal Access Token (classic or fine-grained):
1. Create a token with `read:user` and `public_repo` scopes.
2. Add `GITHUB_TOKEN` to your Vercel project environment variables.
3. If missing, it will gracefully show an empty state.

### GitHub Stars

Star counts for projects and contributions are fetched live on the client side using the `StarCounter` component. 
- It uses the public unauthenticated GitHub REST API.
- If it hits rate limits (60/hr/IP) or fails, it gracefully and silently falls back to the hardcoded `fallback` prop strings.
- Never remove the hardcoded fallbacks in `Projects.tsx` or `Index.tsx`.

## Important Rules

- Never add `meta keywords` tag — Google ignores it and it looks amateur
- Don't export data arrays from page files — causes react-refresh warnings
- Keep OG descriptions under 100 characters — they get truncated on most platforms
- Always use `rel="noopener noreferrer"` on external links
- Run both build AND lint before considering any change complete
- The ASCII portrait in `AsciiPortrait.tsx` is canvas-based with particle physics — don't modify unless asked
