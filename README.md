# vyrx.dev

Terminal-themed developer portfolio. React 19, TypeScript, Tailwind CSS v4, Vite 7. Uses a Gruvbox Material Dark colorscheme with vim-style keybinds.

**Live:** [vyrx.dev](https://vyrx.dev)

## Stack

- React 19 + TypeScript
- Tailwind CSS v4
- Vite 7
- JetBrains Mono
- Lucide icons

## Features

- Animated ASCII portrait with interactive particle physics (canvas-based)
- Vim-style keybinds (`?` for help, shortcuts for socials/resume/cal)
- `tl;dr` recruiter summary card
- GitHub activity calendar
- Last.fm "currently playing" scrobble display
- Blog with popup reader + Medium integration
- Book suggestion system backed by Redis
- Contact form via Resend API (serverless edge functions)
- SEO optimized (JSON-LD Person + project schemas, OG tags, Twitter cards, sitemap)
- Visitor counter (session-aware, Redis-backed)
- Live coding status via WakaTime (online/offline badge with project details popup)

## Development

```bash
npm install
npm run dev       # starts on :8080
npm run build     # production build
npm run lint      # eslint
```

## Env

Copy `.env.example` to `.env` and fill in:

```
# client-side (bundled into app)
VITE_LASTFM_API_KEY       # last.fm scrobbling display

# server-side (set in Vercel dashboard, not prefixed with VITE_)
RESEND_API_KEY            # contact form email
ADMIN_SECRET              # book suggestion admin auth
UPSTASH_REDIS_REST_URL    # redis for suggestions + visitor count
UPSTASH_REDIS_REST_TOKEN  # redis auth token
WAKATIME_API_KEY          # live coding status badge (from wakatime.com/api-key)
```

## Structure

```
src/
  pages/        Index (home), Projects, Blog, Personal, NotFound
  components/   NavBar, Footer, AsciiPortrait, CurrentlyPlaying, CodingStatus, KeybindOverlay, RecruiterCard
api/            Vercel serverless functions (send, suggest-book, get-suggestions, visitor-count, coding-status)
dev/
  api-mock.ts   Local dev mock for all API endpoints
public/
  projects/     Project screenshots and videos (per-project subdirs)
  desktop/      Desktop setup screenshots
  launchers/    Phone launcher screenshots
  icons/        Favicon, PWA icons, apple-touch-icon
  resume.pdf    Resume served at /resume.pdf
```

To add/edit projects: `src/pages/Projects.tsx` → `PROJECTS` array.
To add/edit blog posts: `src/pages/Blog.tsx` → `POSTS` array.

## Use as Template

Fork this repo and make it yours:

- **Customizing yourself?** See [`CUSTOMIZATION.md`](CUSTOMIZATION.md) — section-by-section guide for editing projects, blog, tl;dr card, SEO, deploying to Vercel, setting up Redis/Resend, and everything in between.
- **Using an AI coding assistant?** It will automatically read [`AGENTS.md`](AGENTS.md), ask for your info, and apply all the changes for you.

## License

MIT
