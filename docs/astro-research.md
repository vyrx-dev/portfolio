# astro research — verified snippets for the spa → astro migration

> verified 2026-10-17 against docs.astro.build, npm registry, shiki, satori + astro-og-canvas readmes, vercel docs/kb.
> everything below is copy-ready; anything not confirmed is marked `UNVERIFIED`. do not re-research — implement from here.
> sources: astro docs (content-collections, fonts, sitemap, endpoints, syntax-highlighting, environment-variables, images, pages, view-transitions, astro:content ref, astro:zod ref, vercel integration, rss recipe) · vercel kb custom-404 · unpkg @shikijs/themes@4.5.0 · astro-og-canvas@0.13.2 readme.

---

## 1. versions (npm view, 2026-10-17)

| package | latest | already in package.json | used by |
|---|---|---|---|
| astro | **7.4.0** (published 2026-10-15) | `^7.4.0` | everything |
| @astrojs/react | 7.1.0 | `^7.1.0` | islands |
| @astrojs/sitemap | 3.7.4 | `^3.7.4` | P5 |
| @astrojs/rss | 4.0.19 | no | P4 |
| @astrojs/vercel | 11.0.15 | no | P6 |
| @astrojs/check | 0.9.10 | `^0.9.10` | P1 gate |
| eslint-plugin-astro | 3.2.1 | `^3.2.1` | P1 gate |
| astro-eslint-parser | 3.2.0 | `^3.2.0` | P1 gate |
| satori | 0.62.0 | no | P5 og |
| @resvg/resvg-js | 2.6.2 | no | P5 og |
| sharp | 0.35.5 | no | og alternative |
| astro-og-canvas | 0.13.2 | no | og alternative |
| shiki | 4.5.0 | transitively via astro | P4 (theme ids §7) |

- 7.4.0 is 2 days old; `7.3.8` was the last patch of the previous minor if you want a more baked release. **checklist says "astro 6" — see conflicts note at the end.**
- new deps needed later: `@astrojs/rss`, `@astrojs/vercel`, `satori`, `@resvg/resvg-js` (log them per hard rule 8).

## 2. content collections

`src/content.config.ts` (at `src/` root — NOT `src/content/config.ts`). imports verified: `defineCollection` from `astro:content`, `z` from `astro/zod` (a re-export of **zod 4**), `glob` from `astro/loaders`.

```ts
// src/content.config.ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    excerpt: z.string().optional(),
    readTime: z.string().optional(), // real frontmatter is "8 min" — a STRING
    ogImage: z.string().optional(),
    pinned: z.boolean().default(false),
  }),
});

export const collections = { blog };
```

- matches all 5 existing posts: `tags` missing on `my-journey.md` (default `[]`), `readTime: 8 min` unquoted string, `date` unquoted YAML → already a `Date`, `pinned: true` only on my-journey.
- zod 4 notes: use top-level `z.email()` / `z.url()` (not `z.string().email()`); custom messages are `{ error: "..." }` in `.refine()` (not `message`). `z.coerce.date()` unchanged.
- after editing the schema, restart dev or press `s` to sync the content layer (docs note).

query + render in a page (docs-verified):

```astro
---
// src/pages/blog/[slug].astro
import { getCollection, render } from "astro:content";

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

const { post } = Astro.props;
const { Content, headings } = await render(post); // entry.render() is removed (astro 5+)
---
<article><Content /></article>
```

- `render(entry)` returns `{ Content, headings, remarkPluginFrontmatter }`.
- `CollectionEntry` fields: `id` (slugified by glob loader), `.data`, `.body` (`string | undefined` — raw markdown), `.rendered`, `.filePath`.
- listing sort (mirror legacy `src/data/posts.ts:111-114`):

```ts
const posts = (await getCollection("blog")).sort((a, b) => {
  if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
  return a.data.date < b.data.date ? 1 : -1;
});
```

- reuse legacy helpers verbatim from `src/data/posts.ts:59-86`: `readingTime()` fallback for `readTime`, `firstImage(body)` for og:image/thumb, `firstSentence(body)` for `excerpt`.
- GFM (tables, strikethrough, task lists) is enabled by default in astro markdown → `react-markdown` + `remark-gfm` become dead deps (prune in P8).

## 3. fonts (self-hosted JetBrains Mono)

fonts config is **stable top-level** now (not `experimental.fonts`). google provider downloads at build time → zero `fonts.googleapis.com` requests (R4).

```js
// astro.config.mjs
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  fonts: [
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600, 700],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["ui-monospace", "monospace"],
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.google(),
      weights: [400],
      styles: ["italic"],
    },
  ],
});
```

inject face + preload in `Layout.astro` head:

```astro
---
import { Font } from "astro:assets";
---
<Font cssVariable="--font-jetbrains-mono" preload />
```

wire into tailwind 4 (theme lives in global.css):

```css
@theme inline {
  --font-mono: var(--font-jetbrains-mono);
}
```

- provides `var(--font-jetbrains-mono)` + `font-mono` utility; `preload` only emits `<link rel="preload">` in production builds.
- fallback plan (if the api misbehaves in P2): drop `public/fonts/*.woff2` + manual `@font-face` in global.css — same result, more manual.
- og image note: the fonts api can hand satori a font file via `fontData` + `experimental_getFontFileURL` (from `astro:assets`) — the official docs' satori example. add `formats: ["woff2", "woff"]` to the family if you use that path, because satori can't read woff2 (§8).

## 4. api endpoints (`prerender = false`) + env vars

with `output: "static"`, every on-demand route must opt out: docs — "you must opt out of prerendering for each custom endpoint with `export const prerender = false`" (requires the adapter, §11).

```ts
// src/pages/api/coding-status.ts (same shape for api/send.ts, api/github.ts)
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = async () => {
  const key = process.env.WAKATIME_API_KEY;
  if (!key) {
    return new Response(JSON.stringify({ error: "not configured" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }
  // ... same logic + response shape as legacy/api/coding-status.ts
};
```

env var rules (docs-verified):

- `import.meta.env.X` is **statically replaced at build time** → fine for public config, wrong for runtime secrets in endpoints.
- `process.env.X` works at runtime on vercel (docs: "with most adapters you can access environment variables with `process.env`").
- typed alternative: `import { getSecret } from "astro:env/server"; const key = getSecret("WAKATIME_API_KEY");` → `string | undefined`, no schema needed. if a var IS declared in an `astro:env` schema, secrets are validated at import/start — pass dummy values during builds that lack the real ones (documented gotcha).
- local dev: put the 3 keys in `.env` (gitignored) — real endpoints replace `dev/api-mock.ts`.

## 5. sitemap

```js
// astro.config.mjs
import sitemap from "@astrojs/sitemap";
// site: "https://heyamit.dev" must be set for absolute urls
integrations: [sitemap()],
```

- emits `dist/sitemap-index.xml` + `dist/sitemap-0.xml` at build (no `public/sitemap.xml` file anymore).
- update `public/robots.txt` → `Sitemap: https://heyamit.dev/sitemap-index.xml`; delete the stale `public/sitemap.xml` and `scripts/generate-sitemap.mjs` (P5/P8).
- options if needed later: `filter`, `serialize`, `customPages`, `filenameBase` (3.4.0+), `namespaces` (3.6.0+).
- R7 = no trailing slashes; grep `dist/sitemap-0.xml` in P5 to confirm emitted urls match canonicals.

## 6. rss

```ts
// src/pages/rss.xml.ts
import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";

export const GET: APIRoute = async (context) => {
  const posts = await getCollection("blog");
  return rss({
    title: "amit — blog",
    description: "posts about linux, dev tools and whatever i'm breaking this week.",
    site: context.site!,
    trailingSlash: false, // R7
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.excerpt ?? "",
      link: `/blog/${post.id}`,
    })),
  });
};
```

- `context.site` comes from config `site`; `trailingSlash: false` keeps links slash-free.
- summary feed by default; full-content items need a `content:` field rendered from markdown (see rss recipe "including full post content") — optional, not required for R4.

## 7. shiki syntax highlighting

```js
// astro.config.mjs
markdown: {
  shikiConfig: {
    theme: "gruvbox-dark-medium",
    wrap: true, // optional
  },
},
```

- shipped gruvbox ids in shiki 4.5.0 (`@shikijs/themes`): `gruvbox-dark-{hard,medium,soft}`, `gruvbox-light-{hard,medium,soft}`. **`gruvbox-material-*` is NOT shipped** (checked the 4.5.0 file list; tm-themes has no material variant either) — vendoring custom theme json is possible but not worth it; gruvbox-dark-medium reads as material-adjacent.
- output is `<pre class="astro-code gruvbox-dark-medium" style="background-color:#282828;...">` with inline colors per token. the inline `background-color` beats CSS without `!important` — for the 4 reading themes use:

```css
[data-reading-theme="paper"] .astro-code,
[data-reading-theme="sepia"] .astro-code {
  background-color: /* theme code bg */ !important;
}
```

- dual-theme exists (`themes: { light: "gruvbox-light-medium", dark: "gruvbox-dark-medium" }` + `--shiki-dark` CSS vars) but only supports 2 buckets vs our 4 themes → not worth it; single dark theme + bg override above is the recommendation.
- copy button = read `pre.querySelector("code").textContent` (plain pre/code, no api needed); collapse >40 lines is pure CSS/JS (P4).

## 8. og images — `src/pages/og/[slug].png.ts`

build-time endpoint (default prerender) + `getStaticPaths`; uses satori → svg → resvg → png:

```ts
// src/pages/og/[slug].png.ts
import { getCollection } from "astro:content";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import type { APIRoute } from "astro";

const regular = readFileSync("./src/assets/og/jetbrains-mono-regular.woff");
const bold = readFileSync("./src/assets/og/jetbrains-mono-bold.woff");

export async function getStaticPaths() {
  const posts = await getCollection("blog");
  return posts.map((post) => ({ params: { slug: post.id }, props: { title: post.data.title } }));
}

export const GET: APIRoute = async ({ props }) => {
  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          display: "flex", flexDirection: "column", justifyContent: "space-between",
          width: "1200px", height: "630px", padding: "80px",
          backgroundColor: "#0d0e0f", color: "#ebdbb2",
          fontFamily: "JetBrains Mono", fontSize: "64px", lineHeight: 1.2,
        },
        children: props.title,
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "JetBrains Mono", data: regular, weight: 400, style: "normal" },
        { name: "JetBrains Mono", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  return new Response(png, { headers: { "Content-Type": "image/png" } });
};
```

gotchas:

- **satori fonts must be ttf / otf / woff — NOT woff2.** vendor `jetbrains-mono-{regular,bold}.woff` under `src/assets/og/` (or use the fonts-api `fontData` + `experimental_getFontFileURL` path with `formats: ["woff"]` — §3).
- satori takes react-style vdom with **inline styles only** (no Tailwind, no classes). plain `{ type, props }` objects work; `satori-html` can template html strings if hand-writing vdom gets annoying (extra dep — log it).
- read fonts once at module scope; `readFileSync` is fine at build.
- output: `dist/og/<slug>.png` → served at `https://heyamit.dev/og/<slug>.png` (use for og:image, §9).

alternative — `astro-og-canvas@0.13.2` (wraps satori + canvaskit, less control, faster to ship):

```ts
import { OGImageRoute } from "astro-og-canvas";
import { getCollection } from "astro:content";

const posts = await getCollection("blog");
const pages = Object.fromEntries(posts.map((post) => [post.id, { title: post.data.title }]));

export const { getStaticPaths, GET } = await OGImageRoute({
  pages,
  getImageOptions: (_path, page) => ({
    title: page.title,
    bgGradient: [[13, 14, 15]],
    border: { color: [184, 197, 114], width: 8, side: "inline-start" },
    padding: 80,
  }),
});
```

- pnpm/isolated installs need `canvaskit-wasm` as a direct dep (readme note; npm is fine). migration P5 already picked satori + resvg — use that unless time is tight.

## 9. astro:assets + absolute og:image urls

```astro
---
import { Image } from "astro:assets";
import cover from "../assets/cover.png";
---
<Image src={cover} alt="cover" widths={[400, 800]} sizes="(max-width: 800px) 100vw, 800px" />
```

- gives width/height → CLS fix allowed by R5. markdown body images: **updated 2026-10-19** — no longer public paths. images moved to `src/content/blog/**` and referenced relatively; satteri collects local paths and astro's vite-plugin-markdown emits optimized `/_astro/*.webp` with width/height/lazy. absolute public paths are NOT processed (dev-toolbar audit flags them).
- lightbox wrap per P4: `<Content components={{ img: PostImage }} />` — **WRONG (verified 2026-10-18):** astro 7.4 ignores `components` for `.md` renders (static html string; only MDX applies overrides). use a satteri hast plugin instead: `markdown: { processor: satteri({ hastPlugins: [plugin] }) }` in `astro.config.mjs` — see `src/lib/blogMarkdown.mjs` (P4).
- og:image must be absolute and in static html (updated 2026-10-19 — body images are no longer public paths, so resolve through astro:assets):

```astro
const LOCAL_IMAGES = import.meta.glob("/src/content/blog/**/*.{png,jpg,jpeg,webp,avif}", { eager: true });
const local = LOCAL_IMAGES[`/src/content/blog/${firstImage(post.body ?? "").replace(/^\.\//, "")}`]?.default;
const og = local ? (await getImage({ src: local })).src : post.data.ogImage ?? `/og/${post.id}.png`;
const ogUrl = new URL(og, Astro.site).href; // → https://heyamit.dev...
<meta property="og:image" content={ogUrl} />
<link rel="canonical" href={new URL(Astro.url.pathname, Astro.site).href} />
```

- per-post chain (R2): frontmatter `ogImage` → first body image → generated card. site pages keep `/og-image.png` + `/og-image-twitter.png`.
- content collections can validate local images with the `image()` schema helper (`schema: ({ image }) => ...`) — not needed here: body images are processed by the markdown pipeline, og:image uses the glob above.

## 10. 404 on vercel static

- `src/pages/404.astro` → build emits `dist/404.html` (special-cased by astro, works with the default directory build format).
- vercel zero-config (kb, updated 2026-07-16): "Emit a `404.html` file to your Output Directory and it will be served as the 404 page when a route does not match any other static file." → unknown urls get **HTTP 404** with that page, identical in preview and production (same static output served by the same mechanism).
- P5 action: remove the `/(.*) → /index.html` rewrite from `vercel.json` — that catch-all is the current soft-404 cause (§1 of checklist). also drop the stale "rewrites `/api/...`" entries; the adapter handles api routes.
- vercel's branded 5xx "custom error pages" docs are Enterprise-only — irrelevant; the plain `404.html` path is all we need.
- dev: `astro dev` serves `404.astro` for unknown routes too; confirm the curl matrix during P8.

## 11. vercel adapter + config

```js
// astro.config.mjs
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://heyamit.dev",
  output: "static",
  adapter: vercel(),
});
```

- adapter is only there so the 3 `prerender = false` endpoints become serverless functions; all pages remain static, content pages keep ~0 KB JS.
- env vars (unchanged from today, set in dashboard → settings → environment variables, production + preview): `WAKATIME_API_KEY`, `GITHUB_TOKEN`, `RESEND_API_KEY`.
- `vercel.json`: ideally delete it entirely. if a file must stay:

```json
{ "$schema": "https://openapi.vercel.sh/vercel.json" }
```

- `@vercel/analytics@2.0.1` + `@vercel/speed-insights@2.0.0` are already deps; wire them in P2/P8 via their `inject()` / `injectSpeedInsights()` helpers (verify exact import at implementation — low risk).

## 12. adsense (blog posts only)

```astro
---
// src/components/AdSlot.astro
interface Props { slot: string }
const { slot } = Astro.props;
const client = "ca-pub-XXXXXXXXXXXXXXXX";
---
<ins class="adsbygoogle" style="display:block" data-ad-client={client}
  data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true"></ins>
<script is:inline>
  (adsbygoogle = window.adsbygoogle || []).push({});
</script>
```

- loader script, rendered in `Layout.astro` head **only when `ads === true`** (blog post pages), manual ads only:

```astro
<script async is:inline crossorigin="anonymous"
  src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX"></script>
```

- `public/ads.txt` (user pastes real pub id post-approval):

```
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```

- one `push({})` per `<ins>`; two placements per post (after intro, end of article) per P7.
- EEA/UK traffic legally needs a Google-certified consent CMP — enable google's own for free in AdSense → privacy & messaging (adsense policy, not astro docs). privacy page + policy compliance is P7.
- recruiter pages (`/`, `/projects`, `/gears`, `/blog` list) must not include any ad markup — grep built html in P8 (R3).

## 13. view transitions — verdict: skip for v1

- api exists (`<ClientRouter />` from `astro:transitions`, `navigate()` from `astro:transitions/client`, `transition:name|animate|persist`, `fallback`) but it costs a runtime script on every page it's mounted in and adds lifecycle complexity for the 4-theme picker, lightbox, TOC scroll-spy and ascii canvas.
- R4/R6 want ~0 KB JS on content pages; the old SPA's "instant" feel came at a 520 KB price. astro's native navigation is plenty fast for 5 posts.
- if ever wanted: mount `<ClientRouter />` only in a blog PostLayout, test the theme picker + canvas islands, and treat `transition:persist` on `NavBar` as the first trick.

---

## conflicts with docs/astro-migration.md (read before acting)

1. checklist §2 says "astro 6 is the pick" — npm latest today is astro **7.4.0** (published 2026-10-15) and `package.json` already pins `^7.4.0`; all snippets above are verified against current v7 docs. decide: stay 7.4.x or pin `7.3.8` (last patch of previous minor).
2. checklist P2 says "self-hosted via astro fonts" — confirmed: `fonts` is a stable top-level config option now, no experimental flag, google provider downloads at build.
3. checklist P4 lists `readTime?` without a type — real frontmatter is a string (`8 min`), so schema must be `z.string().optional()`, not a number.
4. checklist P5 uses satori + resvg-js — agreed, but no og deps are installed yet; hard rule 8 → log `satori`, `@resvg/resvg-js` (+ `canvaskit-wasm` only if you pick astro-og-canvas) in the progress log.
5. checklist P4/P5 expect slash-free urls — use `trailingSlash: false` in rss and grep `dist/sitemap-0.xml` + canonicals in P5/P8 to confirm R7.
