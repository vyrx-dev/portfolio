# Customization Guide

Quick reference for editing every section. Find the file, edit the data, done.

---

## Hero & Identity

| What | File | What to edit |
|---|---|---|
| Name & subtitle | `src/pages/Index.tsx` | Search for `amit` in the hero JSX (~line 326) |
| Tech stack pills | `src/pages/Index.tsx` | `STACK` array (line 19) |
| Social links | `src/pages/Index.tsx` | `SOCIALS` array (line 42) |
| Open source contributions | `src/pages/Index.tsx` | `CONTRIBUTIONS` array (line 77) |
| Work experience | `src/pages/Index.tsx` | `EXPERIENCE` array (line 117) |
| "Open to Work" badge | `src/pages/Index.tsx` | Search for `OPEN TO WORK` — remove or toggle |
| ASCII portrait | `src/components/AsciiPortrait.tsx` | The ASCII string data |
| GitHub calendar username | `src/pages/Index.tsx` | Search for `vyrx-dev` in the calendar component |

---

## tl;dr Recruiter Card

**File:** `src/components/RecruiterCard.tsx`

Everything is hardcoded for simplicity — just edit the text directly:

- **Name & tagline** — lines 33–38
- **Currently building** — line 47 (`tarang — effects library for tui`)
- **Notable projects** — lines 57–78 (links + descriptions)
- **Learning** — line 100 (`backend system design`)
- **Currently reading** — line 109 (update book title + author when you finish one)

---

## Projects

**File:** `src/pages/Projects.tsx` → `PROJECTS` array (line 25)

Each project object:
```ts
{
  name: "project-name",
  desc: "one-line description",
  longDesc: "detailed paragraph",
  tech: ["flutter", "dart"],
  img: "/projects/project-name/screenshot.png",
  video: "/projects/project-name/demo.mp4",  // optional
  github: "https://github.com/...",
  live: "https://...",                        // optional
  features: ["feature 1", "feature 2"],       // optional
}
```

**Images/videos** go in `public/projects/<project-name>/`.

---

## Blog Posts

**File:** `src/content/blog/<slug>.md`

Posts are markdown files — drop one in and it shows up automatically (loaded by `src/data/posts.ts`).

Each post's frontmatter:
```md
---
title: My post title
date: 2026-06-01
excerpt: One line used for the meta description. (optional — falls back to the
         first ~150 chars of the post body)
pinned: true                  # optional — keeps it at the top of the list
---

Markdown body here...
```

**Images** go in `public/blog/` and are referenced from frontmatter or the body.

---

## Gear Page

**File:** `src/pages/Gear.tsx`

| Section | What to edit |
|---|---|
| Tools / setup | `CATEGORIES` array (line 16) — hardware, audio, core, cli, gui, browser extensions |
| Desktop screenshots | `SCREENSHOTS` array (line 77) — images in `public/desktop/` |
| Launcher screenshots | `LAUNCHERS` array (line 78) — images in `public/launchers/` |

---

## Link Previews (Shareable Descriptions)

What people see when you paste your link on Twitter, Discord, WhatsApp, etc.

**Homepage:** `index.html` (lines 6–33)
- `<title>` → page title (Google, browser tab)
- `og:title` + `og:description` → Discord, WhatsApp, LinkedIn, Slack, Telegram
- `twitter:title` + `twitter:description` → Twitter/X
- `og:image` / `twitter:image` → preview image (replace `public/og-image.png`)

**Subpages:** edit the `<Helmet>` block inside each page file:
- `src/pages/Projects.tsx`
- `src/pages/Blog.tsx`
- `src/pages/BlogPost.tsx`
- `src/pages/Gear.tsx`

---

## SEO & Structured Data

**File:** `index.html`

| Section | What it does |
|---|---|
| `Person` schema (line 42) | Google Knowledge Panel — name, socials, skills |
| `sameAs` array | links Google shows as your social profiles |
| `knowsAbout` array | skills Google associates with you |
| `SoftwareSourceCode` schemas (line 84) | your projects appearing in Google AI Overview |
| `WebSite` schema (line 69) | site-level info for search |

**Other SEO files:**
- `public/robots.txt` — usually no changes needed
- `public/manifest.json` — PWA name and description
- `public/sitemap.xml` — auto-generated at build time by `scripts/generate-sitemap.mjs`, don't edit by hand. It's gitignored and rebuilt on every `npm run build`/deploy (static pages have no `lastmod`, posts use their frontmatter date).

---

## Assets

```
public/
  projects/<name>/    screenshots + videos per project
  desktop/            desktop setup screenshots (desktop-1.jpg, etc.)
  launchers/          phone launcher screenshots
  icons/              favicon.ico, apple-touch-icon.png, PWA icons
  og-image.png        link preview image (1200×630)
  og-image-twitter.png  twitter card image
  avatar.png          profile photo used in JSON-LD
  resume.pdf          served at /resume.pdf
```

---

## Environment Variables

Server-side vars go in **Vercel dashboard → Settings → Environment Variables**. All are optional — the features degrade silently if missing:

```
RESEND_API_KEY       # contact form (server-side)
WAKATIME_API_KEY     # live coding status badge (server-side, wakatime.com/api-key)
GITHUB_TOKEN         # required for fetching open source contributions (needs read:user and public_repo scope)
```

---

## Full Deployment Setup

Everything you need to go from clone to live site.

### 1. Vercel (Hosting)

1. Go to [vercel.com](https://vercel.com) → sign up with GitHub
2. Click "Add New Project" → import your forked repo
3. Framework preset: **Vite** (should auto-detect)
4. Deploy — your site is now live at `your-project.vercel.app`
5. To add a custom domain: Settings → Domains → add your domain and follow DNS instructions

### 2. Resend (Contact Form Emails)

The contact form sends emails through Resend's API.

1. Go to [resend.com](https://resend.com) → create a free account
2. Go to API Keys → create a new key
3. Add to Vercel: Settings → Environment Variables:
   - `RESEND_API_KEY` → your API key
4. Update the recipient email in `api/send.ts` (search for the email address)
5. **Optional:** verify your domain in Resend for better deliverability (Settings → Domains)

### 3. WakaTime (Live Coding Status)

Shows your coding status badge on the homepage. Optional — the badge hides itself if no key is set.

1. Install the [WakaTime plugin](https://wakatime.com/neovim) for your editor
2. Get your API key from [wakatime.com/api-key](https://wakatime.com/api-key)
3. Add `WAKATIME_API_KEY` to your Vercel environment variables

### 4. Google Search Console (Indexing & Sitemap)

This tells Google your site exists and submits your sitemap for crawling.

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Add Property → enter your domain (e.g. `heyamit.dev`)
3. Verify ownership (easiest method: DNS TXT record through your domain provider)
4. Once verified: Sitemaps → submit `https://yourdomain.com/sitemap.xml`
5. Google will start indexing your pages within a few days

### 5. Update Domain References

Search and replace these across the project:

| Find | Replace with |
|---|---|
| `heyamit.dev` | your domain |
| `vyrx-dev` | your GitHub username |
| `amitwt` | your Twitter/X handle |
| `Amit` | your name |
| `vyrx` | your username |

Files that contain domain references:
- `index.html` (canonical URL, OG URLs, JSON-LD)
- `public/robots.txt` (sitemap URL)
- `scripts/generate-sitemap.mjs` (domain used to build sitemap URLs)
- `src/pages/Index.tsx` (social links, GitHub links)
- `src/components/RecruiterCard.tsx` (project links)

---

## Nav & Routing

- **NavBar:** `src/components/NavBar.tsx`
- **Routes:** `src/App.tsx`
- **Footer:** `src/components/Footer.tsx`

To add a new page: create `src/pages/NewPage.tsx`, add a route in `App.tsx`, add a nav link in `NavBar.tsx`.

---

## Don't Need a Feature?

| Feature | How to remove |
|---|---|
| Contact form | Delete `api/send.ts`, remove the form from `Index.tsx` |
| Blog | Remove blog route from `App.tsx`, delete `src/pages/Blog.tsx` + `src/pages/BlogPost.tsx`, remove nav link |
| Gears page | Remove route from `App.tsx`, delete `src/pages/Gear.tsx`, remove nav link |
| Live coding status | Remove the `CodingStatus` component from `Index.tsx` |
| GitHub calendar | Remove the `GitHubCalendar` component + `react-github-calendar` dep from `Index.tsx` |
| "Open to Work" badge | Search `OPEN TO WORK` in `Index.tsx` and delete those blocks |
