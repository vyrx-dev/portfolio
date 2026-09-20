# heyamit.dev

Terminal-themed developer portfolio. React 19, TypeScript, Tailwind CSS v4, Vite 7. Uses a Gruvbox Material Dark colorscheme.

**Live:** [heyamit.dev](https://heyamit.dev)

## Stack

- React 19 + TypeScript
- Tailwind CSS v4
- Vite 7
- JetBrains Mono
- Lucide icons

## Features

- Animated ASCII portrait with interactive particle physics (canvas-based)
- `tl;dr` recruiter summary card
- GitHub activity calendar
- Blog rendered from local markdown posts
- Gears page (`/gears`) — desktop setup, tools, and screenshots
- Contact form via Resend API (serverless edge functions)
- Live coding status via WakaTime (online/offline badge with project details popup)
- SEO optimized (JSON-LD Person + project schemas, OG tags, Twitter cards, auto-generated sitemap)
- PWA installable (manifest + icons)

## Development

```bash
npm install
npm run dev       # starts on :8080
npm run build     # production build (also regenerates sitemap)
npm run lint      # eslint
```

## Env

Server-side vars go in **Vercel dashboard → Settings → Environment Variables**:

```
RESEND_API_KEY       # contact form email
WAKATIME_API_KEY     # live coding status badge (from wakatime.com/api-key)
GITHUB_TOKEN         # required for fetching open source contributions (needs public_repo scope)
```

Both are optional — the features degrade silently if missing.

## Structure

```
src/
  pages/        Index (home), Projects, Blog, BlogPost (post page), Gear, NotFound
  components/   NavBar, Footer, AsciiPortrait, RecruiterCard, CodingStatus, StarCounter, Modal, Lightbox, Breadcrumbs, BlogThemePicker, ScrollToTop
  content/blog/ markdown posts (<slug>.md with frontmatter)
  data/         posts.ts (loads + parses blog frontmatter)
api/            Vercel serverless functions (send, coding-status)
dev/
  api-mock.ts   Local dev mock for all API endpoints
public/
  projects/     Project screenshots and videos (per-project subdirs)
  desktop/      Desktop setup screenshots
  launchers/    Phone launcher screenshots
  icons/        Favicon, PWA icons, apple-touch-icon
  resume.pdf    Resume served at /resume.pdf
```

- To add/edit projects: `src/pages/Projects.tsx` → `PROJECTS` array.
- To add a blog post: drop a `<slug>.md` file into `src/content/blog/` with `title`, `date`, and `excerpt` frontmatter.

## Use as Template

Fork this repo and make it yours:

- **Customizing yourself?** See [`CUSTOMIZATION.md`](CUSTOMIZATION.md) — section-by-section guide for editing projects, blog, tl;dr card, SEO, deploying to Vercel, setting up Resend/WakaTime, and everything in between.
- **Using an AI coding assistant?** It will automatically read [`AGENTS.md`](AGENTS.md), ask for your info, and apply all the changes for you.

## License

MIT