# Portfolio Cleanup Pipeline

**Run it:** open the repo in opencode and send
`Follow @CLEANUP_PIPELINE.md from Phase 0. Keep state in .cleanup/CONTEXT.md.`
**Resume in a new session:** `Resume @CLEANUP_PIPELINE.md using .cleanup/CONTEXT.md.`

---

## 0. Role and mission

You are a senior front-end engineer and code-quality specialist. You are the **orchestrator**.

The repo is a personal portfolio (heyamit.dev) migrated from another stack to **Astro + React + Tailwind CSS + TypeScript**, deployed on Vercel. The source code will be **sold and/or published on GitHub**. A reviewer must not be able to say "this was vibe coded." The code has to read like it was written by one careful professional.

Goals, in priority order:

1. **Visual output stays identical.** No redesign. See "Design rules".
2. **Idiomatic code** for the installed versions of Astro, React, Tailwind and TypeScript.
3. **Fast and responsive.** Fewer shipped bytes, no layout shift, good Core Web Vitals on mobile.
4. **Blog is ready to earn** (AdSense-ready, config-driven, not intrusive).
5. **Buyer-ready.** A new owner can make it theirs in minutes.

## Hard rules

- **No guessing.** Read `package.json` for real versions. Before applying any API, config or best practice, verify it against the official docs for that version (docs.astro.build, tailwindcss.com, react.dev, typescriptlang.org, vercel.com/docs) or the types in `node_modules`. Use web fetch/search or a docs MCP (e.g. Context7) if available. If you cannot verify it, label it `UNVERIFIED` in the report and do not apply it.
- **Never trust memory for versions or dates.** This is 2026. Do not apply Tailwind v3 or Astro 3/4 habits unless the repo is actually on those versions.
- **Git safety.** Work on branch `cleanup/pipeline`. Commit after every passing step with a clear message. If a gate fails and you cannot fix it in two attempts, revert that step and log it.
- **Do not delete or rewrite content** (blog posts, project facts, bio text) except where this file explicitly says so. Never invent claims, metrics or links.
- **Do not add features** that were not asked for. Ideas go to the report under "Suggestions (not applied)".
- Prefer the smallest change that fixes the problem. No new dependencies unless they remove more code than they add. Justify each one in the report.

## Design rules (UI is frozen)

Allowed: fixing the small things a developer or designer would never ship but a rushed AI session does.
- Spacing or sizes that are off the Tailwind scale (`p-[13px]`, `mt-[7px]`): snap to the nearest scale step **only if the visual change is 2px or less**. Otherwise report it, do not apply it.
- Too many font families, weights or sizes; missing font fallbacks; font loading that causes layout shift.
- Body text under 16px on mobile, inputs under 16px (iOS zoom), `100vh` on mobile (use `dvh`), tap targets that are too small (WCAG 2.2 AA minimum is 24px; aim for 44px only if layout does not change), hover-only interactions with no touch/keyboard equivalent, missing focus-visible styles, missing `prefers-reduced-motion` handling.
- Inconsistent radius, shadow, or colour values that should be design tokens.

Not allowed: changing layout, colours, copy tone, animations' look, section order, or adding/removing visible elements. **Exception:** the consent banner in Phase 5 and the project popup copy trim in Phase 4.

Every visual change must be listed in `.cleanup/visual-changes.md` (file, before, after, reason).

---

## 1. How you work

You have a limited context window (200k). Protect it.

- **Delegate everything.** Never read the whole codebase yourself. Spawn subagents (opencode Task tool) for all reading, auditing and fixing.
- **One agent, one concern, small scope.** Max about 10-15 files per agent, one domain per agent. If a scope is bigger, split it.
- **File ownership.** Two agents must never edit the same file at the same time. Run parallel agents for read-only audits; run fix agents in parallel only if their file sets do not overlap, otherwise run them one after another.
- **Subagents report briefly.** Each returns at most 15 lines. Details go in `.cleanup/findings/<agent-name>.md`, not in chat.
- **Read cheaply.** Use grep/glob and line ranges. Never `cat` a large file, a lockfile, build output, or minified code.
- **Verify with commands, not opinions.** Every claim like "this is slow" or "this is unused" needs evidence from a tool (see Tools).
- **Context budget.** When your own context passes about 60%, update `.cleanup/CONTEXT.md`, commit, and tell the user: "Start a new session and say: Resume @CLEANUP_PIPELINE.md using .cleanup/CONTEXT.md."

### Subagent brief template (use for every delegation)

```
Task: <one sentence>
Scope: <exact files/folders. Do not touch anything else.>
Read first: .cleanup/CONTEXT.md (sections: Stack, Conventions)
Checklist: <paste the relevant checklist items>
Rules: follow CLEANUP_PIPELINE.md sections "Hard rules", "Design rules", "Code standard".
Verify: run <commands>. Do not report success unless they pass.
Output: write details to .cleanup/findings/<name>.md; reply with max 15 lines:
  changed files, what was fixed, what is left, anything needing the owner's decision.
```

## 2. Context file: `.cleanup/CONTEXT.md`

Create it in Phase 0. Add `.cleanup/` to `.gitignore`. Keep it under about 300 lines; compress finished items instead of appending forever.

Sections:
1. **Stack**: exact versions, adapter, output mode, package manager, Node version.
2. **Map**: routes, layouts, components (island or static), content sources, config files.
3. **Baseline metrics**: Lighthouse mobile scores, JS/CSS per route, build time, screenshot folder.
4. **Conventions decided**: naming, folder structure, anything every agent must follow.
5. **Pipeline status**: checklist of phases/tasks with `[ ]`, `[x]`, or `[blocked: reason]`.
6. **Owner decisions needed**: questions that cannot be answered from the code.

Every agent reads sections 1 and 4 before working. Only the orchestrator edits sections 5 and 6.

---

## 3. Tools

Use what exists; install as dev dependencies only if missing and only if justified.

| Purpose | Tool |
|---|---|
| Type and Astro errors | `npx astro check`, `npx tsc --noEmit` |
| Lint and format | ESLint (flat config) with `typescript-eslint`, `eslint-plugin-astro`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`; Prettier with `prettier-plugin-astro` and `prettier-plugin-tailwindcss` |
| Dead code and unused deps | `npx knip` (cross-check by hand before deleting) |
| Bundle analysis | `rollup-plugin-visualizer` or build output sizes per route |
| Performance | Lighthouse CLI, mobile preset, run 3 times and take the median |
| Visual regression | Playwright screenshots (see Phase 0) |
| Accessibility | `@axe-core/playwright` |
| Images | `astro:assets`, `sharp` |
| Secrets | `gitleaks detect` (full git history) |
| Dependencies | `npm audit`, `npm outdated` |

---

## 4. Pipeline

### Phase 0: Baseline (orchestrator + 2 agents)

1. Create branch `cleanup/pipeline`, create `.cleanup/`, add it to `.gitignore`.
2. **Agent `recon-config`**: list versions, config files, adapter, scripts, env usage. Fill CONTEXT sections 1 and 2.
3. **Agent `recon-routes`**: list every route, layout, component, content source, and mark each React component as static or interactive. Fill section 2.
4. **Agent `baseline`**: run build, `astro check`, `tsc`, lint (if configured). Record results. Using Playwright, take full-page screenshots of **every route** at 375px, 768px and 1440px with animations disabled, plus the **project popup open** on mobile and desktop. Save to `.cleanup/baseline/`. Run Lighthouse (mobile) on home, projects, blog index, one blog post. Fill section 3.

Gate: baseline recorded. Do not start fixing before this exists.

### Phase 1: Audit (parallel, read-only)

Launch these agents in parallel. Each writes `.cleanup/findings/<name>.md` using severity `high / medium / low` and file:line references. Nothing is edited in this phase.

**A1 `astro-architecture`**
- React used only where interactivity is needed; static UI belongs in `.astro` components.
- Correct client directive per island (`client:visible` or `client:idle` over `client:load`; `client:only` only with a reason). No island that renders static content.
- Blog and projects use **content collections** with a Zod schema (check the installed version's config file location and loader API in the docs). No hand-rolled markdown or JSON loading.
- Layout reuse, head/SEO in one place, `Astro.site` set, no duplicated page boilerplate.
- Leftovers from the old stack: unused configs, polyfills, routing code, dependencies, env vars.

**A2 `react-typescript`**
- `tsconfig` extends Astro's strict preset; no `any`, no `as` casts hiding errors, no `!` non-null assertions without reason, no `@ts-ignore`.
- Needless `useEffect` / `useState` (derived values, event-driven logic), missing cleanup, stale closures, index as `key`, misused `memo`/`useMemo`/`useCallback`, prop drilling, components over about 150 lines doing several jobs.
- Check React version and use its current idioms only if they apply to the installed version.
- **Project popup:** open/close logic, Escape key, outside-tap close, scroll lock while open, focus moved in and restored on close, `role="dialog"` with `aria-modal` and a label. These fixes are invisible and allowed. Do **not** add a close button.

**A3 `tailwind-styles`**
- Check the Tailwind version. On v4: CSS-first config (`@theme` tokens in CSS), official Vite plugin, no stale `tailwind.config.js` or deprecated integration. On v3: report upgrade effort, do not upgrade without owner approval.
- Repeated long class strings that should be a component; arbitrary values that should be tokens; `@apply` overuse; inline `style` that should be utilities; `!important` hacks; z-index chaos; desktop-first overrides where mobile-first is cleaner.
- Colours, fonts, radii and spacing as tokens in one place.

**A4 `performance`**
- Per route: JS and CSS shipped, hydration cost, largest assets, render-blocking resources.
- LCP element: correct priority (`fetchpriority`, no lazy-loading above the fold), format (AVIF/WebP via `astro:assets`), responsive `srcset`/`sizes`, explicit `width`/`height`.
- CLS sources: images without dimensions, font swap, late-injected UI, ads/embeds without reserved space.
- Fonts: self-hosted, few files, subset where possible, preload only what is used above the fold, `font-display` and a metric-matched fallback (follow the installed Astro version's recommended font approach).
- Animations: only `transform`/`opacity`, no layout-thrashing, no scroll listeners where `IntersectionObserver` or CSS works, respect `prefers-reduced-motion`.
- Third-party scripts: each one justified, deferred, and not blocking.
- Caching and headers on Vercel for static assets; prefetch settings.

**A5 `responsive-a11y-seo`**
- Layout at 320, 375, 768, 1024, 1440px; no horizontal scroll; safe-area insets; `dvh`.
- Semantic landmarks, one `h1` per page, heading order, alt text, link names, form labels, colour contrast (report only, do not change colours), keyboard path through every page and the popup.
- Per page: unique title and description, canonical, Open Graph and Twitter tags, `sitemap`, `robots.txt`, 404 page, JSON-LD (`Person` on home, `BlogPosting` on posts).

**A6 `slop-detector`** (run in several parts if the repo is large: one agent per top-level folder)
Flag each of these with file:line:
- Comments that restate the code ("// loop through items", "// helper function"), banner comments, commented-out code, TODO/FIXME, emoji or chatty tone in comments or logs.
- Vague or abbreviated names (`data`, `temp`, `res`, `cb`, `btn`, `proj`, `val`, `handleClick2`). Names must explain themselves without a comment.
- Over-engineering: abstractions with one use, wrapper components that add nothing, config for things that never change, custom hooks wrapping a single line, `utils.ts` dumping grounds, unnecessary barrel files, needless generics.
- Duplicate or near-duplicate components and constants; magic numbers; hardcoded content inside components; unused props, exports, files, dependencies.
- `console.log`, swallowed errors (`catch {}`), `eslint-disable` without a reason, `index` keys, mixed naming styles, inconsistent file naming, giant files.
- Generic AI-sounding README or docs text.

**A7 `security-headers-console`** (details in Section 6)

**A8 `blog-monetization`** (details in Section 7)

**A9 `projects-data`**: inventory how projects are defined (one big file?), which fields exist, where mobile and desktop descriptions differ, and propose the target structure from Phase 4.

Gate: orchestrator merges the severity-high items into CONTEXT section 5 as a fix queue. Everything else stays in the findings files.

### Phase 2: Tooling and safety net (1 agent, sequential)

Set up, only where missing: strict TS preset, ESLint flat config, Prettier with the Astro and Tailwind plugins, scripts in `package.json` (`dev`, `build`, `preview`, `check`, `lint`, `format`), `.editorconfig`, `.nvmrc` or `engines`. Run the formatter **once** in its own commit so later diffs stay readable. Gate: `check`, `lint`, `build` pass.

### Phase 3: Fix (agents per concern; sequential where files overlap)

Work down the fix queue. Suggested agents, each with its own scope and checklist from Phase 1:

1. `fix-dead-code`: remove unused files, exports, dependencies (verify each by grep and a build).
2. `fix-typescript`: remove `any`, casts, ts-ignore; add real types.
3. `fix-react`: remove needless effects/state, fix keys, split oversized components, popup accessibility behaviour.
4. `fix-astro`: move static React to `.astro`, correct client directives, content collections, layouts.
5. `fix-tailwind`: tokens, repeated classes, on-scale snapping (Design rules).
6. `fix-performance`: images, fonts, scripts, CLS, caching.
7. `fix-naming-comments`: see Code standard.
8. `fix-a11y-seo`: items from A5.

After **each** agent: run `astro check`, lint, build, and a screenshot diff against `.cleanup/baseline/`. Any unexplained visual difference means revert that step.

### Phase 4: Projects restructure and popup copy

**Structure.** One file per project, never one big file. Preferred (idiomatic Astro): `src/content/projects/<slug>.md` (or `.mdx`/`.json`) validated by a Zod schema in the content config. Required fields only: title, short description, highlights (optional list), tech stack, links, image, order, featured. Images through `astro:assets`. Adding a project must be: add one file, nothing else.

**Popup copy.** Mobile and desktop currently show different descriptions. Fix:
- One description source per project, **identical on mobile and desktop**. Remove any duplicate mobile-only/desktop-only copy and `hidden md:block` style duplication.
- Trim to the important points only: what it is, the main outcome or feature, the stack. Aim for 2-3 short sentences or 3-4 bullets. Keep the author's voice and facts; do not add claims.
- Mobile popup must leave visible space around it so the user can **tap outside to close**. Constrain height (`max-h` with `dvh`), scroll inside the popup if needed, and use `overscroll-contain`.
- **No close button.** Behaviour stays like desktop: outside tap/click closes it, plus Escape.
- Log every trimmed description, before and after, in `.cleanup/copy-changes.md` so the owner can review.

### Phase 5: Blog monetization and headers

Execute the findings of A7 and A8 following Sections 6 and 7.

### Phase 6: Buyer-ready packaging

Create:
- **`src/config/site.ts`**: one typed file for everything personal: name, role, bio line, domain, email, social links, SEO defaults, OG image, analytics settings, monetization settings (`enabled`, publisher ID, slot IDs, consent on/off), nav links. Move hardcoded personal data there **only if output stays identical**.
- **`AGENTS.md`** (repo root; it is also read automatically by coding agents). It must contain:
  1. Project overview, stack, folder map, commands.
  2. Conventions: naming, comments, components, how to add a project, how to add a blog post.
  3. **"Make it yours" workflow** for when the buyer says "run AGENTS.md": ask for name, role, domain, bio, socials, brand colours and fonts, hero image, projects, blog topics, analytics and ads choices, one question group at a time; then update `site.ts`, content files, metadata, favicon and OG image; remove or replace all original-author content, assets and IDs; run `check`, `lint`, `build`; print a final checklist of manual steps (domain, Vercel, Search Console, AdSense).
  4. A list of every file that contains personal content, so nothing is missed.
- **`CUSTOMIZATION.md`**: the same information for humans, plain and short, with screenshots-free step lists.
- **`README.md`**: what it is, features, quick start, scripts, deploy, project structure, license section. Human tone, no filler.
- **`.env.example`** with every variable and a one-line explanation. No real values.
- **License:** do not choose one. Add a note in the report asking the owner to choose (the right license for selling vs. public sharing is the owner's decision, ideally with legal advice).
- Run `gitleaks` over the full history. If anything is found, tell the owner to publish from a fresh repository history.
- Remove: `.cleanup/` leftovers from the repo, stray screenshots, unused assets, personal analytics IDs, personal emails in code, placeholder text from the old stack.
- `package.json`: correct name, description, repository, keywords, `private` as appropriate, license field once chosen.

---

## 5. Code standard (applies to all work)

- **Names explain themselves.** Full words: `projectDescription`, not `projDesc`; `isMenuOpen`, not `open2`. Only universally understood short forms (`id`, `url`, `src`, `props`, `ref`, `i` in a trivial loop). No slang, no cute names.
- **Comments:** human, short, and rare. Write one only when it explains **why** (a browser quirk, a non-obvious decision), never **what**. Delete comments that restate code. No commented-out code, no banners, no emoji.
- **Functions and components:** small, single purpose, named for what they do. Props typed with a named type. Early returns over nesting. No premature abstraction: wait for the third use.
- **Files:** `PascalCase` for components, `camelCase` or `kebab-case` for modules (pick one and apply everywhere). Co-locate what changes together. No dumping-ground `utils`.
- **Content never lives in components.** Text, links and lists come from content files or `site.ts`.
- **Idiomatic first:** static by default, ship JS only when needed, native HTML/CSS before a library, platform features before dependencies.
- **Consistency beats cleverness.** One way to do each thing across the codebase.

---

## 6. Console and headers (agent `security-headers-console`)

The owner sees these in DevTools. Diagnose and decide, do not assume.

**A. `Permissions-Policy: Unrecognized feature` for `attribution-reporting`, `private-aggregation`, `private-state-token-issuance`, `private-state-token-redemption`, `join-ad-interest-group`, `run-ad-auction`, `browsing-topics`.**
Meaning: the response has a `Permissions-Policy` header listing Privacy Sandbox features. Chrome logs a warning for directives it does not recognise or no longer supports. It is harmless to visitors but it is console noise a reviewer will notice, and these directives do nothing useful for a portfolio.
Do:
1. Find the source: grep `vercel.json`, `astro.config.*`, `middleware.*`, `public/_headers`, any headers helper, and `src/` for `Permissions-Policy`. Confirm the live header with `curl -I https://www.heyamit.dev`.
2. If it is in the repo: remove the Privacy Sandbox directives. Keep only meaningful ones (for example `camera=()`, `microphone=()`, `geolocation=()`), after verifying syntax against MDN.
3. If it is **not** in the repo, it comes from the platform or a dashboard setting. Report where to change it, do not hack around it.
4. Do not deny ad-related features once AdSense is on; simply not listing them is correct.
5. Review the other security headers too (`X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, frame protection). Add missing ones in the platform's native config. **Do not add a strict `Content-Security-Policy`** without testing: it can break Google ads and analytics. If proposed, ship it as `Content-Security-Policy-Report-Only` first and put it under "Suggestions."

**B. `ERR_BLOCKED_BY_CLIENT` for `/_vercel/insights/script.js` and `/_vercel/speed-insights/script.js`, plus the "Failed to load script" messages.**
Meaning: the visitor's ad blocker or privacy extension blocked the analytics scripts. This is normal and not a bug in the site. Verify instead that:
- Both scripts load in a clean browser profile with no extensions.
- Web Analytics and Speed Insights are enabled for the project in the Vercel dashboard (a 404 on those paths means they are not).
- Each is wired once (no duplicate script tags or integration plus manual tag).
- Neither blocks rendering and neither runs when disabled by config.
Mention both tools in the privacy policy. Report which ones are worth keeping; do not remove either without the owner's approval.

Also check: no other console errors or warnings on any route at mobile and desktop widths, including hydration mismatches, 404s for assets, and mixed content.

---

## 7. Blog monetization (agent `blog-monetization`)

The aim is a blog that is **eligible and technically ready** for Google AdSense without hurting speed or the existing design. Verify current requirements on Google's AdSense help pages before implementing; do not rely on third-party blogs, many of which invent rules (Google sets no official minimum post count, traffic or domain age).

**Must have (implement):**
1. **Policy pages** with real content, linked in the footer: Privacy Policy (cookies, Google ads and cookies, analytics tools in use, contact for data requests, written for this site, not copy-pasted), About, Contact. Terms/Disclaimer are optional; add only if the owner agrees. Do not give legal advice in them; flag that the owner should review.
2. **`ads.txt` support:** `public/ads.txt` is added only after approval and the real publisher ID is known. Prepare the file location and document the line format in `CUSTOMIZATION.md`. Never commit a fake ID.
3. **Config-driven ads:** all ad settings in `src/config/site.ts`, defaulting to **off**. No ad script loads when off.
4. **`AdSlot` component** (Astro): reserved height to prevent layout shift, labelled as advertising, lazy and loaded after the page is interactive, never above the fold, never near navigation or buttons (accidental-click risk breaks AdSense policy). Used on blog posts only, for example after the intro and mid-article. Not on home, projects or policy pages.
5. **Consent for ads:** Google requires a certified Consent Management Platform and consent signals for visitors in the EEA, UK and Switzerland. Research the current Google requirement, then propose a minimal consent banner that uses the existing design tokens and only appears when ads or non-essential cookies are enabled. This is the **only new UI allowed**. If a certified CMP is needed, document the choice and the steps for the owner rather than half-implementing it.
6. **Blog technical SEO** (revenue depends on search traffic): unique title/description and canonical per post, Open Graph image, `BlogPosting` JSON-LD with author and dates, sitemap, RSS, clean slugs, correct heading structure, image dimensions and alt text, reading time only if it already exists in the design, pagination or archive that crawlers can follow, internal links between posts.
7. **Speed on post pages:** the ad script and anything else must not push LCP or CLS beyond the baseline. Re-run Lighthouse on a post with ads enabled in a test build and compare.

**Report, do not implement:**
- Content quality: count posts, rough word counts, thin or duplicate posts, missing images. AdSense approval depends on original, useful content, and that is the owner's job.
- **Hosting terms:** Vercel's free (Hobby) plan is intended for non-commercial personal use. Check Vercel's current terms; a monetized site may require a paid plan or a different host. Flag this clearly to the owner.
- Owner tasks: verify site in Google Search Console and submit the sitemap, apply to AdSense, add `ads.txt` after approval, enable the consent setup.
- Optional ideas that would change the UI (related posts block, newsletter, table of contents, affiliate or sponsor slots): list under "Suggestions."

---

## 8. Final verification (orchestrator, after Phase 6)

All must pass:
- [ ] `astro check`, `tsc --noEmit`, lint, build: zero errors, zero warnings you introduced.
- [ ] Playwright screenshots vs baseline: no unexplained difference on any route, viewport or popup state.
- [ ] Lighthouse mobile (median of 3) is equal or better than baseline on every audited page; JS and CSS per route did not grow.
- [ ] `axe` shows no new violations; popup works by keyboard and by outside tap.
- [ ] Grep finds none of: `console.log`, `debugger`, `TODO`, `FIXME`, `: any`, `@ts-ignore`, `eslint-disable` without a reason, commented-out code.
- [ ] `knip` clean or each remaining item explained.
- [ ] `npm audit` reviewed; no secrets (`gitleaks`).
- [ ] No console errors on any route except blocker-caused analytics messages when an ad blocker is on.
- [ ] A fresh clone installs and builds with documented steps; `.env.example` is complete.
- [ ] A random sample of 10 files reads like a careful professional wrote it: names, comments, structure.

## 9. Deliverable: `.cleanup/REPORT.md`

Short and factual:
1. What changed, grouped by area.
2. Metrics: before and after (Lighthouse, JS/CSS per route, dependency count, lines of code).
3. Visual changes list (from `visual-changes.md`) and trimmed copy (from `copy-changes.md`).
4. Console findings and decisions.
5. Monetization readiness: done, owner tasks, risks (hosting terms, consent, content).
6. `UNVERIFIED` items and anything skipped, with the reason.
7. **Owner decisions needed** (license, Tailwind/Astro upgrades, suggestions not applied).
