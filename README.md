# Personal portfolio and blog

A static-first personal site built with Astro. It has a home page, a project gallery, a Markdown blog, a gear list, a contact form and a privacy page.

## Features

- Static pages by default. React islands only for the project grid and wheel, GitHub calendar, coding status and contact form.
- Projects and blog posts come from Markdown collections in `src/content/`.
- Blog with drafts, RSS, sitemap and generated social images.
- Contact form delivery through Resend, GitHub contributions and WakaTime status through three small API routes.
- Tailwind CSS theme tokens and reading themes for blog posts.
- Security headers in `vercel.json`; ads off by default.

## Quick start

Requires Node 22.22.0 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Fill the three keys in `.env` if you want the coding status, contributions list and contact form to work. Each variable is explained in `.env.example`.

## Scripts

| Command                | What it does                                                 |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start the dev server.                                        |
| `npm run dev:reset`    | Restart after clearing the Vite cache.                       |
| `npm run build`        | Build the static site into `dist/client/`.                   |
| `npm run preview`      | Serve the built files locally. API routes are not available. |
| `npm run check`        | Run Astro and TypeScript checks.                             |
| `npm run lint`         | Run ESLint.                                                  |
| `npm run format`       | Format with Prettier.                                        |
| `npm run format:check` | Check formatting.                                            |
| `npm run sync`         | Generate Astro types.                                        |

## Deploy

The project is set up for Vercel: build with `npm run build`; the adapter writes the deployable output and you add the three environment variables in the hosting project. Static files also land in `dist/client` for hosts that ask for a publish directory. Cloudflare Pages and Netlify work too; see `CUSTOMIZATION.md` for the adapter and headers changes.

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

`AGENTS.md` covers conventions and the full workflow for making the site yours. `CUSTOMIZATION.md` is the human version.

## License

No license has been chosen for this project yet. The `LICENSE` file still carries the previous author's MIT notice; the owner should pick the license they want, with legal advice if the code will be sold, and replace that file before distributing the code.
