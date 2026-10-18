# Customization

What to do when someone clones or forks this repo and asks for help customizing it.

## When Someone Clones This Repo

If a user has cloned or forked this repo and asks you to help them customize it, **start by collecting their information before making any changes.** Ask them ALL of the following in one message:

### Required Information

```
1. What's your name?
2. What's your username / handle?
3. What do you do? (e.g. "frontend dev", "mobile dev", "designer")
4. Social links:
   - GitHub URL
   - Twitter/X URL
   - LinkedIn URL
   - Any others (Medium, Reddit, etc.)
5. List your projects (for each one):
   - Name
   - One-line description
   - Tech stack
   - GitHub link
   - Live demo link (if any)
   - Do you have a screenshot/video? (if yes, where is it?)
6. Do you have blog posts? If yes:
   - Title, date, and a short summary for each
7. What's your current focus? (for the "building" section in the tl;dr card)
8. What are you learning right now?
9. What book are you reading?
10. Do you have a resume PDF?
11. Do you have an OG image (1200×630) for link previews?
12. Color scheme preference — keep gruvbox or change?
```

### Then Apply Changes In This Order

1. **Identity** — `src/layouts/Layout.astro` (name, titles, meta descriptions) and the JSON-LD blocks in `src/pages/index.astro` (Person schema, sameAs social links, knowsAbout skills)
2. **Hero section** — `src/pages/index.astro` (name, subtitle, STACK array, SOCIALS array)
3. **Projects** — `src/pages/projects.astro` (PROJECTS array), add images to `public/projects/<name>/`
4. **tl;dr card** — `src/components/RecruiterCard.tsx` (all sections are hardcoded text)
5. **Blog** — add markdown files to `src/content/blog/` (`<slug>.md`), or remove the blog section if none
6. **Gears** — `src/pages/gears.astro` (CATEGORIES array, or remove the page if they don't want it)
7. **Contributions** — `src/pages/index.astro` (CONTRIBUTIONS array — remove if none)
8. **Experience** — `src/pages/index.astro` (EXPERIENCE array)
9. **SEO** — update `src/pages/rss.xml.ts`, `public/robots.txt` sitemap URL, `astro.config.mjs` `site`, and `public/manifest.json`
10. **Assets** — replace `public/og-image.png`, `public/avatar.png`, favicon in `public/icons/`, resume in `public/resume.pdf`

If the user has fewer projects than the template, remove extras from the PROJECTS array — the grid layout handles any count automatically. Same for blog posts, contributions, and experience entries.

### Verification

After all changes, always run:
```bash
npm run check    # astro check — must pass
npm run lint     # must show 0 errors, 0 warnings
npm run build    # must succeed with no errors
```
