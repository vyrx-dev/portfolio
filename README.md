# Personal portfolio and blog

A static-first personal site built with Astro: home page, project gallery, Markdown blog, gear list, contact form and privacy page.

## Features

- Static HTML by default. React only where the interaction is real: project grid and desktop wheel, GitHub calendar, coding status badge, contact form.
- Projects and posts are Markdown files in `src/content/`; identity, SEO, navigation, analytics and monetization live in `src/config/site.ts`.
- Blog with drafts, RSS, sitemap and generated social images.
- Contact form through Resend; GitHub contributions and WakaTime status through three small API routes.
- Security headers in `vercel.json`; ads off by default.

## Quick start

Requires Node 22.22.0 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Fill the three keys in `.env` for the coding status, contributions list and contact form. Each variable is explained in `.env.example`; without them those features stay idle or show an error.

## Scripts

| Command                | What it does                                                 |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start the dev server.                                        |
| `npm run dev:reset`    | Clear the Vite cache and restart.                            |
| `npm run build`        | Build the static site into `dist/client/`.                   |
| `npm run preview`      | Serve the built files locally. API routes are not available. |
| `npm run check`        | Run Astro and TypeScript checks.                             |
| `npm run lint`         | Run ESLint.                                                  |
| `npm run format`       | Format with Prettier.                                        |
| `npm run format:check` | Check formatting.                                            |
| `npm run sync`         | Generate Astro types.                                        |

## Deploy

Built for Vercel: `npm run build`, then set the three environment variables in the hosting project. The adapter writes the deployable output, and the static files also land in `dist/client` for hosts that ask for a publish directory. Adapter and header changes for Cloudflare Pages or Netlify are in `CUSTOMIZATION.md`.

## Project structure

```text
src/
  components/   Astro and React UI
  config/       site settings: identity, SEO, analytics, monetization
  content/      blog and project Markdown
  layouts/      page shell and metadata
  lib/          content helpers
  pages/        routes and API endpoints
  styles/       Tailwind theme and global styles
public/         static assets
scripts/        local preview server
```

## Docs

- `CUSTOMIZATION.md` — make the site yours, deploy it elsewhere.
- `AGENTS.md` — conventions, content fields and the workflow for coding agents.

## License

No license has been chosen yet. `LICENSE` still carries the previous author's MIT notice; the owner should pick the license they want, with legal advice if the code will be sold, and replace that file before distributing the code.
