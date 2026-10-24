# AGENTS.md

This file provides instructions for AI coding agents working on this repository.

## Project Overview

Terminal-themed developer portfolio + blog, built with **Astro 7** (static output + React islands), TypeScript, and Tailwind CSS v4. Deployed on Vercel (static files + one serverless function for API routes, via `@astrojs/vercel`). Uses the Gruvbox Material Dark colorscheme.

Every page is **pre-rendered HTML** — content and meta tags are fetchable without JS. React only hydrates small interactive islands.

## Read These Before Working

- **Any code or markup change** → `docs/agents/style.md`
- **Repo layout, build/deploy, dev server issues** → `docs/agents/architecture.md`
- **Blog posts, og images, feeds** → `docs/agents/blog.md`
- **API routes, env vars, tokens** → `docs/agents/api-endpoints.md`
- **Ads** → `docs/agents/adsense.md`
- **Someone cloning/forking this repo** → `docs/agents/customization.md`
- **Migration history and phase checklist** → `docs/astro-migration.md`; **verified API notes** → `docs/astro-research.md` (both before large changes)

## Session Protocol

- Read `PROGRESS.md` at session start — it is the living state file.
- Update `PROGRESS.md` after each completed checklist item.
- Delegate all code edits, searches, verification, and documentation updates to subagents — the user's context window is 200k and delegation conserves it.
- Before any commit: `npm run check && npm run lint && npm run build` → 0 errors, 0 warnings.

## Hard Rules

- No code comments.
- Lowercase text throughout the UI.
- Never commit on `master` and never push — work on `feat/astro`; the user merges when ready.
- `legacy/` is pre-Astro reference code — read-only, never edit; removed after the migration is merged.
