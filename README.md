# Personal portfolio and blog

Amit’s personal site, built with Astro. The home page introduces his Go work, links to source code and shows how to get in touch.

## Features

- Static project pages with on-demand demos, a photo gallery at `/photos` and a React setup gallery at `/gears`.
- `/contributions` has a build snapshot of public merged pull requests from all repositories and a cached refresh through `/api/contributions` after an hour. Home shows the three most recent external repository groups. The endpoint needs no key and the static preview shows the snapshot.
- Markdown projects and posts in `src/content/`. Identity, stack, links and analytics live in `src/config/site.ts`.
- [Personal archives](src/content/personal.ts) and milestones share `/archives`.
- Four site-wide themes, `/rss.xml`, `/sitemap-index.xml`, `/llms.txt` and generated social images.
- A public email address with a copy button. The original PDF is available at `/resume` and `/resume.pdf`. Set `showResume` to `true` to show the home page link.
- Security headers in `vercel.json`.

## Quick start

Use Node 22.22.0 or newer, below version 25.

```bash
npm install
npm run dev
```

No credentials are needed for the portfolio. If you use the existing coding status, GitHub or email API endpoints, copy `.env.example` to `.env` and fill in the relevant keys.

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

Run `npm run build` for Vercel. Configure any API credentials on the host. The adapter writes the deployable output, and the static files also land in `dist/client` for hosts that ask for a publish directory. On another host, configure a permanent redirect from `/resume` to `/resume.pdf`.

## Project structure

```text
src/
  components/   Astro and React UI
  config/       site settings: identity, SEO, analytics
  content/      blog and project Markdown, personal archives
  layouts/      page shell and metadata
  lib/          content helpers
  pages/        routes and API endpoints
  styles/       Tailwind theme and global styles
public/         static assets
scripts/        local preview server
```

## Docs

- `CUSTOMIZATION.md` — make the site yours, deploy it elsewhere.
- `AGENTS.md` — design decisions and conventions for coding agents.

## License

MIT. See [LICENSE](LICENSE).
