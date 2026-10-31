# AGENTS.md

Instructions for coding agents working in this repository. Humans should read `CUSTOMIZATION.md`. `README.md` is the short overview.

## Project overview

A personal portfolio and blog built with Astro. Almost every page is static HTML. React is used only where the page needs real interaction: the project grid and desktop wheel, the GitHub calendar, the coding status badge, and the contact form.

- Astro 7.4.0, `output: "static"`, `trailingSlash: "never"`.
- Three API routes are server-rendered because they call external services: `/api/coding-status`, `/api/github`, `/api/send`.
- React 19.2.4 through `@astrojs/react`. Tailwind CSS 4.2.1 with a CSS-first theme in `src/styles/global.css`. TypeScript 5.9.
- npm, Node >= 22.22.0.
- Deployed on Vercel through `@astrojs/vercel`.

## Commands

| Command                | What it does                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`          | Start the local dev server.                                                                                                      |
| `npm run dev:reset`    | Stop the dev server, clear `node_modules/.vite`, start again.                                                                    |
| `npm run build`        | Build the static site into `dist/client/`.                                                                                       |
| `npm run preview`      | Serve `dist/client` (or `dist` when that folder is absent) with `scripts/serve-dist.mjs`. The API routes are not available here. |
| `npm run check`        | Run `astro check` (types and Astro diagnostics).                                                                                 |
| `npm run lint`         | Run ESLint.                                                                                                                      |
| `npm run format`       | Format the repository with Prettier.                                                                                             |
| `npm run format:check` | Check formatting without writing.                                                                                                |
| `npm run sync`         | Generate Astro types.                                                                                                            |

Run `npm run check`, `npm run lint` and `npm run build` before claiming a change is complete.

## Folder map

```text
src/
  components/   Astro and React UI
  config/       site.ts: identity, SEO, navigation, analytics, monetization
  content/
    blog/       one folder per post: <slug>/index.md plus its images, and _template.md
    projects/   one folder per project: <slug>/index.md plus its image
  layouts/      Layout.astro: head, SEO tags, navigation, footer
  lib/          content helpers, markdown plugin, theme storage
  pages/        routes, API routes, RSS, llms.txt, OG image endpoint
  styles/       global.css with Tailwind @theme tokens
public/         files copied as-is: icons, images, videos, robots.txt, manifest
scripts/        local static preview server
```

`src/config/site.ts` is the single source for personal settings. Import `site` or `absoluteUrl` from it. If a personal value is still hardcoded elsewhere, move it there while keeping the rendered output identical.

| Field          | Contents                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `name`         | Short display name used in the navigation and page titles.                                                                          |
| `fullName`     | Full name used in metadata and structured data.                                                                                     |
| `role`         | One-line role, for example "backend engineer".                                                                                      |
| `bio`          | Short bio used on the home page and in metadata.                                                                                    |
| `domain`       | Production URL without a trailing slash. Keep `site` in `astro.config.mjs` in sync.                                                 |
| `email`        | Public contact address used by the contact form and privacy page.                                                                   |
| `github`       | GitHub username used by the contributions API and calendar.                                                                         |
| `handle`       | Short handle printed on the gear page and in structured data.                                                                       |
| `aliases`      | Alternate handles used in structured data.                                                                                          |
| `supportUrl`   | Support or donation link shown in the navigation.                                                                                   |
| `socials`      | List of `{ label, url }` links shown on the home page.                                                                              |
| `nav`          | List of `{ to, label }` navigation links.                                                                                           |
| `seo`          | `title`, `description`, `ogImage`, `ogImageAlt`, `siteName`, `locale` and `twitter`.                                                |
| `analytics`    | `vercel` and `speedInsights` booleans. `src/layouts/Layout.astro` injects each one only when its flag is true.                      |
| `monetization` | `enabled`, `adsenseClient`, `slots` and `consent`. Ads stay off while `enabled` is false or the client ID is not a `ca-pub-` value. |

## Conventions

- **Naming.** Components are `PascalCase.astro` or `PascalCase.tsx`. Modules are `camelCase.ts`. Avoid a shared `utils.ts`; name helpers after what they do.
- **Islands.** Add React only for real interactivity. One island per concern. Use `client:visible` unless the interaction must be ready immediately.
- **Comments.** Explain why, not what. No banner comments and no commented-out code.
- **Content.** Components and pages render content; they do not own it. Blog posts and projects live in `src/content/**`. Identity, SEO defaults, navigation, analytics and monetization live in `src/config/site.ts`.
- **Styling.** Use the existing `@theme` tokens from `src/styles/global.css`. Do not use an arbitrary value when a token already exists.
- **Blog URLs.** Every published post URL is `/blog/<slug>` and must never change. A rename needs a redirect plus a note in the pull request.
- **Secrets.** Never commit real keys. `.env*` files are ignored; `.env.example` lists the variables.

## Add a project

Create one folder at `src/content/projects/<slug>/` containing `index.md` and the project image. Put the image next to the Markdown file and reference it as `./image.png`; do not create a shared or nested image folder. The collection is validated by the Zod schema in `src/content.config.ts`, and `src/pages/projects.astro` reads it through `src/lib/projects.ts`. Nothing else needs editing. The folder name is the project slug; keep it stable.

| Field        | Required | Notes                                                                                     |
| ------------ | -------- | ----------------------------------------------------------------------------------------- |
| `title`      | yes      | Project name.                                                                             |
| `tagline`    | yes      | Short line shown in cards.                                                                |
| `tech`       | yes      | List of technologies.                                                                     |
| `image`      | yes      | Path relative to `index.md`, normally `./image.png`. Processed by `astro:assets`.          |
| `imageAlt`   | no       | Description for screen readers. Add it when the image carries information.                |
| `repo`       | no       | Repository URL.                                                                           |
| `live`       | no       | Live demo URL.                                                                            |
| `video`      | no       | Video path under `public/projects/<slug>/`, for example `/projects/<slug>/preview.mp4`.   |
| `tags`       | no       | Filter tags. Defaults to an empty list.                                                   |
| `highlights` | no       | List of short outcome or feature lines.                                                   |
| `order`      | yes      | Number controlling the display order.                                                     |
| `featured`   | no       | `true` includes the project in featured lists. Defaults to `false`.                       |
| `status`     | no       | `completed`, `building` or `pending`.                                                     |
| `accent`     | no       | One of the terminal colour tokens defined in `src/styles/global.css`.                     |

Copy an existing folder in `src/content/projects/` as the starting point, then replace the values and the image. If the project has a preview video, put it at `public/projects/<slug>/preview.mp4` and point the `video` field at that path. `public/projects/` holds videos only.

## Write and publish a blog post

1. Copy `src/content/blog/_template.md` to `src/content/blog/<slug>/index.md`. The folder name becomes the URL: `/blog/<slug>`.
2. Keep that post's images in the same folder and reference them as `./image.webp`. Do not create a shared or nested image folder.
3. Fill in the front matter. Only `title` and `date` are required. `tags`, `excerpt`, `readTime`, `ogImage`, `pinned`, `updated`, `cover` and `coverAlt` are optional.
4. Leave `draft: true` while writing. Drafts are excluded from the build, the sitemap and the RSS feed.
5. Set `draft: false` to publish. Write the body below the front matter and delete the template comment.
6. Run `npm run check` and `npm run build`, then confirm `/blog/<slug>` appears in the output.

Rules: never change a published slug (the folder name is the slug), never rewrite an existing post's body to satisfy a schema change, and never invent an `excerpt`, cover image or alt text that the author did not provide. Only `<slug>/index.md` files are collected; `_template.md` and any folder whose name starts with an underscore are ignored.

## Make it yours

When the buyer says "run AGENTS.md" or asks to make the site theirs, follow this workflow. Ask one question group at a time, wait for the answer, then continue. Do not ask everything at once.

1. **Identity:** name, role and one-line bio.
2. **Domain:** production domain and the contact email.
3. **Socials:** the links to show on the home page.
4. **Brand:** accent colours and font choices. Colours map to the `@theme` tokens in `src/styles/global.css`; fonts are configured in `astro.config.mjs`.
5. **Hero image:** replace the portrait and avatar assets.
6. **Projects:** title, tagline, stack, repository and live URL, and a screenshot for each project.
7. **Blog:** keep, delete or replace the existing posts, and choose future topics.
8. **Analytics:** keep Vercel Analytics, switch to the host's analytics, or turn analytics off.
9. **Ads:** leave ads off unless the owner has an approved AdSense account. The default is `monetization.enabled: false`.

Then:

- Update `src/config/site.ts`, `astro.config.mjs` (site URL, fonts, adapter if the host changes), `public/manifest.json` and `public/robots.txt`.
- Replace the content in `src/content/projects/` and `src/content/blog/`, and every personal value listed in the inventory below.
- Replace `public/icons/favicon.ico`, `public/icons/apple-touch-icon.png`, `public/icons/icon-192x192.png`, `public/icons/icon-512x512.png` and `public/og-image.png`.
- Update `package.json` metadata and the README if the project name changes.
- Remove the original author's content, assets and identifiers. Do not leave their name, domain, email, handles, repository links, screenshots, portrait or resume behind.
- Run `npm run check`, `npm run lint` and `npm run build`.
- Print the manual checklist: point the domain's DNS at the host, create the hosting project and set the three environment variables, verify the domain in Search Console and submit the sitemap, and only then configure AdSense if it is being used.

## Files containing personal content

Verified with `grep` for `heyamit`, `vyrx`, `Amit`, `amit`, the contact email and the social handles. Excludes build output and `.cleanup/`.

**Configuration and metadata**

- `src/config/site.ts` (identity, socials, navigation, SEO, analytics, monetization)
- `astro.config.mjs` (`site` URL)
- `package.json` (project name and repository)
- `public/manifest.json` (app name and description)
- `public/robots.txt` (sitemap URL)
- `LICENSE` (copyright holder)
- `CLEANUP_PIPELINE.md` (internal cleanup notes; remove it from the delivered repository)

**Layout and pages**

- `src/layouts/Layout.astro` reads the defaults from `src/config/site.ts`; check it when you change SEO or analytics. It does not hold literal personal values anymore.
- `src/pages/index.astro` (name, bio, socials, email, JSON-LD, resume link)
- `src/pages/404.astro`
- `src/pages/projects.astro`
- `src/pages/blog/index.astro`
- `src/pages/blog/[slug].astro` (author and publisher JSON-LD)
- `src/pages/gears.astro` (personal setup and configuration links)
- `src/pages/privacy.astro` (contact email and browser storage keys)
- `src/pages/rss.xml.ts`
- `src/pages/llms.txt.ts`
- `src/pages/og/[slug].png.ts`
- `src/pages/api/github.ts` (GitHub username)
- `src/pages/api/send.ts` (contact inbox)

**Components and libraries**

- `src/components/ContactForm.tsx` (contact email)
- `src/components/Footer.astro` (India Standard Time clock)
- `src/components/GitHubCalendar.tsx` (GitHub username)
- `src/components/ProjectsInteractive.tsx` and `src/components/ProjectsWheel.tsx` (custom event name)
- `src/lib/blogTheme.ts` (local storage key)

**Content**

- `src/content/projects/*/index.md` (all project facts and repository or live links)
- `src/content/blog/**/index.md` (all posts)
- `src/content/blog/**` and `src/content/projects/**` images and videos

**Assets**

- `public/avatar.png`, `public/ascii-dp.svg`, `public/resume.pdf`
- `public/icons/*` and `public/og-image.png`
- `src/assets/desktop/**`
- `public/projects/<slug>/preview.mp4` (project videos)

The privacy page at `/privacy` is linked from the footer. If analytics or ads change, update that page in the same change.
