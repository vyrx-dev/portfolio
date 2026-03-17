# Customization Guide

Quick reference for editing every section. Find the file, edit the data, done.

---

## Hero & Identity

| What | File | What to edit |
|---|---|---|
| Name & subtitle | `src/pages/Index.tsx` | Search for `amit` in the hero JSX (~line 270) |
| Tech stack pills | `src/pages/Index.tsx` | `STACK` array (line 18) |
| Social links | `src/pages/Index.tsx` | `SOCIALS` array (line 33) |
| Open source contributions | `src/pages/Index.tsx` | `CONTRIBUTIONS` array (line 68) |
| Work experience | `src/pages/Index.tsx` | `EXPERIENCE` array (line 96) |
| "Open to Work" badge | `src/pages/Index.tsx` | Search for `OPEN TO WORK` — remove or toggle |
| ASCII portrait | `src/components/AsciiPortrait.tsx` | The ASCII string data |
| GitHub calendar username | `src/pages/Index.tsx` | Search for `vyrx-dev` in the calendar component |

---

## tl;dr Recruiter Card

**File:** `src/components/RecruiterCard.tsx`

Everything is hardcoded for simplicity — just edit the text directly:

- **Name & tagline** — lines 33–38
- **Currently building** — line 47 (`frat — mobile chat app`)
- **Notable projects** — lines 57–78 (links + descriptions)
- **Learning** — line 86 (`flutter · cybersecurity`)
- **Currently reading** — line 95 (update book title + author when you finish one)

---

## Projects

**File:** `src/pages/Projects.tsx` → `PROJECTS` array (line 23)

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

**File:** `src/pages/Blog.tsx` → `POSTS` array (line 18)

Each post:
```ts
{
  title: "post title",
  date: "2026-01-01",
  tags: ["tag1", "tag2"],
  readTime: "5 min",
  teaser: "one-line hook shown on the card",
  summary: "paragraph shown in the popup",
  url: "https://medium.com/...",    // link to full post
  comingSoon: true,                 // optional — greys out the card
}
```

---

## Personal Page

**File:** `src/pages/Personal.tsx`

| Section | What to edit |
|---|---|
| Books / reading list | `READING` array (line 31) — set `status: "reading"` for current book |
| Favorites (music, food, etc.) | `FAVORITES` array (line 13) |
| Desktop screenshots | images in `public/desktop/`, referenced in the component |
| Launcher screenshots | images in `public/launchers/`, referenced in the component |
| Gear list | hardcoded in the JSX, search for `gear` |
| Timeline | hardcoded in the JSX, search for `timeline` |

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
- `src/pages/Personal.tsx`

---

## SEO & Structured Data

**File:** `index.html`

| Section | What it does |
|---|---|
| `Person` schema (line 36) | Google Knowledge Panel — name, socials, skills |
| `sameAs` array | links Google shows as your social profiles |
| `knowsAbout` array | skills Google associates with you |
| `SoftwareSourceCode` schemas (line 82) | your projects appearing in Google AI Overview |
| `WebSite` schema (line 68) | site-level info for search |

**Other SEO files:**
- `public/sitemap.xml` — update `<lastmod>` dates when you deploy
- `public/robots.txt` — usually no changes needed
- `public/manifest.json` — PWA name and description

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

Copy `.env.example` → `.env`:

```
VITE_LASTFM_API_KEY       # last.fm (client-side, bundled)
RESEND_API_KEY            # contact form (server-side, Vercel)
ADMIN_SECRET              # book suggestion admin (server-side)
UPSTASH_REDIS_REST_URL    # redis (server-side)
UPSTASH_REDIS_REST_TOKEN  # redis (server-side)
```

Server-side vars go in **Vercel dashboard → Settings → Environment Variables**.

---

## Full Deployment Setup

Everything you need to go from clone to live site.

### 1. Vercel (Hosting)

1. Go to [vercel.com](https://vercel.com) → sign up with GitHub
2. Click "Add New Project" → import your forked repo
3. Framework preset: **Vite** (should auto-detect)
4. Deploy — your site is now live at `your-project.vercel.app`
5. To add a custom domain: Settings → Domains → add your domain and follow DNS instructions

### 2. Upstash Redis (Book Suggestions + Visitor Counter)

The contact form book suggestions and visitor counter use Redis. Without these keys, the features silently degrade (no crash).

1. Go to [console.upstash.com](https://console.upstash.com) → create a free account
2. Create a new Redis database (free tier is fine)
3. Copy the **REST URL** and **REST Token** from the database details page
4. Add to Vercel: Settings → Environment Variables:
   - `UPSTASH_REDIS_REST_URL` → the REST URL
   - `UPSTASH_REDIS_REST_TOKEN` → the REST token

### 3. Resend (Contact Form Emails)

The contact form sends emails through Resend's API.

1. Go to [resend.com](https://resend.com) → create a free account
2. Go to API Keys → create a new key
3. Add to Vercel: Settings → Environment Variables:
   - `RESEND_API_KEY` → your API key
4. Update the recipient email in `api/send.ts` (search for the email address)
5. **Optional:** verify your domain in Resend for better deliverability (Settings → Domains)

### 4. Admin Secret (Book Suggestion Deletion)

This protects the delete endpoint so only you can remove book suggestions.

1. Pick any strong secret string (e.g. `openssl rand -hex 32`)
2. Add to Vercel: Settings → Environment Variables:
   - `ADMIN_SECRET` → your secret string

### 5. Last.fm (Currently Playing)

Shows what you're listening to on the homepage. Optional — if missing, the section just won't appear.

1. Go to [last.fm/api/account/create](https://www.last.fm/api/account/create) → create an API account
2. Copy the API key
3. Add to your `.env` file (this one is client-side):
   - `VITE_LASTFM_API_KEY` → your API key
4. Also add it in Vercel env vars so it works in production
5. Update the Last.fm username in the component that fetches scrobbles (search for the current username)

### 6. Google Search Console (Indexing & Sitemap)

This tells Google your site exists and submits your sitemap for crawling.

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Add Property → enter your domain (e.g. `vyrx.dev`)
3. Verify ownership (easiest method: DNS TXT record through your domain provider)
4. Once verified: Sitemaps → submit `https://yourdomain.com/sitemap.xml`
5. Google will start indexing your pages within a few days

### 7. Update Domain References

Search and replace these across the project:

| Find | Replace with |
|---|---|
| `vyrx.dev` | your domain |
| `vyrx-dev` | your GitHub username |
| `amitwt` | your Twitter/X handle |
| `Amit` | your name |
| `vyrx` | your username |

Files that contain domain references:
- `index.html` (canonical URL, OG URLs, JSON-LD)
- `public/sitemap.xml` (all `<loc>` URLs)
- `public/robots.txt` (sitemap URL)
- `src/pages/Blog.tsx` (Medium link)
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
| Book suggestions | Delete `api/suggest-book.ts`, `api/get-suggestions.ts`, `api/delete-suggestion.ts` |
| Visitor counter | Delete `api/visitor-count.ts`, remove counter from `Footer.tsx` |
| Blog | Remove blog route from `App.tsx`, delete `src/pages/Blog.tsx`, remove nav link |
| Currently playing | Remove the `CurrentlyPlaying` component from `Index.tsx` |
| "Open to Work" badge | Search `OPEN TO WORK` in `Index.tsx` and delete those blocks |
