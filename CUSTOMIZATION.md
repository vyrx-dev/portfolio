# Customization

Edit the source files and rebuild to update the site.

See [AGENTS.md](AGENTS.md) for design decisions and coding conventions.

## Before you start

- Install Node 22.22.0 or newer, below version 25.
- Run `npm install`.
- The site needs no credentials. The static preview uses the build snapshot.
- Run `npm run dev` and open the printed local URL.

## Identity and site settings

All personal settings live in `src/config/site.ts`, in the exported `site` object: name, fullName, role, bio, stack, currentProject, domain, email, showResume, github, handle, aliases, support, socials, nav, seo and analytics. Page titles and link-preview descriptions live in `site.seo.pages`, keyed by path. Import that object instead of hardcoding values.

The first intro paragraph on the homepage combines `site.role`, `site.stack[0]` and `site.bio`. The second intro paragraph is plain markup in `src/pages/index.astro`, in the `<p>` immediately after it.

Also update:

- `astro.config.mjs`: the `site` URL must match the domain.
- `public/manifest.json`: app name, short name and description.
- `public/robots.txt`: the sitemap URL.
- `package.json`: name, description, repository and keywords.

Replace `public/resume.pdf` with your own PDF. Set `site.showResume` to `true` to display the link. Hiding the link leaves the file public.

## Add a project

Copy [the project template](src/content/projects/_template.md) to `src/content/projects/<slug>/index.md`. Add the screenshot alongside it and set `image` to its relative path. For example, a folder named `my-tool` creates `/projects/my-tool`.

```sh
mkdir -p src/content/projects/my-tool
cp src/content/projects/_template.md src/content/projects/my-tool/index.md
```

- Fill in `title`, `tagline`, `tech`, `image` and `order`. Smaller order numbers come first. Quote text containing a colon.
- Choose `tools`, `mobile`, `linux`, `web` or `ml` as the category. Featured projects can omit it. Set `featured: true` to join the featured list. Only its first three appear on home.
- Uncomment `repo`, `live`, `imageAlt` or `highlights` when relevant. The detail page renders the frontmatter, including each highlight as a bullet. A Markdown body is unnecessary.
- For an optional demo, add `preview.mp4` in the same folder and set `video: true`. The thumbnail frame is 16:9. Video playback starts on request.

## Photos

Edit the image imports and entries in [src/content/photos.ts](src/content/photos.ts). The first entry is the latest photo. Mark four entries with `preview: true` for the small grid. Set `uncropped: true` to show the full image without cropping. The full list appears on `/photos`; `src/components/Photos.astro` renders them.

## Gears

Edit [src/content/gears.ts](src/content/gears.ts) for the gear categories and `desktopScreenshots`. Category colours and icons stay in `src/pages/gears.astro`.

## Archives and milestones

Edit [src/content/personal.ts](src/content/personal.ts). The section order controls [the shared archive page](src/pages/archives.astro) and its jump links. Keep each `id` stable so existing links still work. The homepage links directly to `/archives`.

Copy one row inside the appropriate list and change its values. Only the title is required for an ordinary entry. Use `detail` for the author, audiobook format or link type. Add `url` for a clickable title. Ratings accept 0 to 5 in half-star steps. Omit `rating` to hide the stars.

```ts
{ title: "Dune", detail: "Frank Herbert · Audible", rating: 5 },
{ title: "Dune: Part One", rating: 4.5 },
```

For a milestone, change `done: false` to `done: true` when complete. Visitors cannot toggle your checklist.

## Write and publish a post

```sh
mkdir -p src/content/blog/my-post
cp src/content/blog/_template.md src/content/blog/my-post/index.md
```

1. Pick a stable folder name in place of `my-post`. Write Markdown after the closing `---`.
2. Put the post's images in the same folder and reference them as `./image.webp`.
3. Replace `title` and `date` (YYYY-MM-DD). Uncomment optional fields as needed. Use `homeNote` for the homepage caption. Without it the homepage uses `excerpt`. Without either field the homepage shows only the title.
4. The first local image in the post becomes its link preview. Posts without one use a title card. Set `ogImage` to a public URL to override the preview. Use `updated` for a revision date and `pinned: true` to pin the post on the blog listing.
5. Keep `draft: true` while writing. Drafts do not appear in the build, sitemap or RSS.
6. Set `draft: false` when the post is ready. The URL is `/blog/<slug>`.
7. Run `npm run check` and `npm run build` to confirm the page is generated.

Add the language after the opening three backticks of a code block. For example, `bash` shows Bash and `js` shows JavaScript in the toolbar. Leave it blank for plain text.

Keep published folder names stable. The loaders ignore templates, other Markdown filenames and folders starting with an underscore.

## Replace the favicon and social image

- `public/icons/favicon.ico`
- `public/icons/apple-touch-icon.png`
- `public/icons/icon-192x192.png`
- `public/icons/icon-512x512.png`

`src/pages/og/[slug].png.ts` generates 1200 × 630 previews. Project previews use the screenshot from `image` at `/og/project-<slug>.png`. Post previews live at `/og/<slug>.png`. Image previews fill the card without cropping, and very wide logos stay at their natural size instead of upscaling; `CARD_VERSION` in `src/lib/shareCards.ts` busts cached social previews after a rendering change. The legacy `public/og-image.jpg` is still addressable.

## Deploy

When the content is ready, deploy the static build to any host you prefer. Run `npm run build`; the output is in `dist/client/`.

## Before you publish

Run:

```bash
npm run check
npm run lint
npm run format:check
npm run build
```

Then check the manual items: domain DNS, the hosting project, and Search Console verification with the sitemap submitted.
