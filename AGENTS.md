# Amit’s portfolio

## Design and voice

- Prioritise practicality, readability, then aesthetics. A recruiter should see Amit’s backend focus, Go and email immediately. A developer should be one click from a specific project and its code.
- Let the work speak. Describe concrete engineering choices in plain English. Keep captions short and personal. Never invent achievements, dates, usage figures, experience or milestone completions. Preserve Amit’s post text.
- Keep the compact monospace layout, desktop ASCII portrait, small personal photos and restrained colours. Group email and social links below the intro. Use a desktop email copy button and a single row of icons on phones. Avoid decorative cards, badges, ambient effects and terminal roleplay. Use the tokens in `src/styles/global.css`.
- Let `Layout.astro` align the header, content and footer. Every page uses one `max-w-3xl` width.
- On home, place My archives above the four photo thumbnails. Show the large latest photo on desktop only.
- Keep one persistent theme picker in the footer beside top ↑ on every page. Only the selected theme is highlighted. Preserve visible keyboard focus, reduced motion, touch gestures and offscreen animation pauses. Shortcuts must leave editable fields, media and dialogs alone.

## Editing

- Identity, Go-first stack, social links, navigation, SEO and analytics live in `src/config/site.ts`. Leave `showResume` off unless requested. Keep `/resume` and `/resume.pdf` accessible.
- Posts and projects use `src/content/{blog,projects}/<slug>/index.md`. Start with the corresponding `_template.md`. Keep assets beside the Markdown and preserve published slugs. See [CUSTOMIZATION.md](CUSTOMIZATION.md) for examples and `src/content.config.ts` for accepted fields.
- Write posts in Markdown under the frontmatter. Keep `draft: true` until ready. The three newest published posts appear on home. Use `homeNote` for a short caption and `excerpt` for the feed and previews. Never fabricate excerpts or alt text.
- Projects use frontmatter for the listing and detail page. Use a short tagline, source URL and factual highlights. The first three featured projects by order appear on home. Demos play on request.
- Edit `src/content/personal.ts` for archives and milestones. Home has one “My archives” link. Keep section IDs stable, preserve half-star ratings, keep links as unrated bookmarks and change `done` only with evidence. The checklist is read-only for visitors.
- Keep routes and old links working. Add moves to `src/lib/redirects.mjs`. Check `src/lib/shareCards.ts`, `/llms.txt`, sitemap and RSS when changing routes.

## Implementation and verification

Use npm with Node 22.22 or newer, below 25. Prefer static Astro markup and native browser controls. The Gears gallery uses React. Keep components in PascalCase and helpers in camelCase. Avoid new dependencies for simple interactions.

Run `npm run dev` for local development. Before finishing, run `npm run check`, `npm run lint`, `npm run format:check` and `npm run build`. There is no test script. Use `npm run preview` for static output and redirects. Server APIs need the dev server.

Check changed pages at 360, 768, 1280 and 1440 px. Test keyboard, touch, light and dark themes, and relevant links. Keep audit tools outside the project. Preserve uncommitted work and use a local branch. Push, merge or deploy only when explicitly requested.
