# Design review — tanujnotes + unwiredo

Reference study for the terminal portfolio. Both are clean, restrained personal sites; use their decision-making, not their skin.

## User feedback (2026-10-25)

- Selected work on home: rejected — the projects page is easy to reach.
- Large page-opening prompts/titles/intros (`$ ls ~/...`) on `/projects` and `/blog`: rejected as too much vertical space. The projects opening stays minimal and the blog layout is restored.
- Do not reintroduce these without explicit approval.

## Sources

- Local clone: `tanujnotes.github.io/index.html` (single-file, no JS, hand-drawn type + doodles, sticky phone preview, native show-more).
- Live: https://unwiredo.com (static HTML/CSS/vanilla JS, monochrome UI, giant wordmark, image banners, one frame grammar).
- Screenshots: `/tmp/opencode/shots/tanuj-*.png`, `/tmp/opencode/shots/unwiredo-*.png`, current site `heyamit-{desktop,mobile}.png`.

## What makes them feel designed

1. One dominant element per view. Tanuj: name + intro + 3 links. Unwiredo: giant wordmark and mostly empty first screen.
2. Hierarchy by scale and dimming, not containers. Tanuj: 96 → 23 → 17px. Unwiredo: 200 → 35 → 16px.
3. Restraint in accents. Tanuj has one green action color; unwiredo keeps the UI monochrome and lets photos carry color.
4. Concentrated interaction. One rich preview region, not micro-interactions everywhere. Native `<details>` for progressive disclosure.
5. Confident whitespace. Large section gaps (48–176px) and a short type scale.
6. Human signal in one layer only (handwriting/doodles/personal copy) while body content stays boring and readable.
7. Mobile subtracts instead of compressing: no hover-only information, previews removed.
8. Performance is part of the calm: little JS, no entrance choreography, no autoplay.

## What not to copy

- Handwriting fonts, wobbly pills, doodles, smileys, the phone mockup, the green accent, light/dark toggle, exact 96px/160px values, giant `-20px` tracking. They belong to the references and clash with gruvbox/JetBrains Mono/terminal chrome.
- Hover-only essential content, CSS-background images without alt/lazy/srcset, unlabeled menus, hidden nav, 26 breakpoints, overlong paragraphs, commerce/affiliate layout, oneko/childhood-photo gimmicks.
- Any copy, images, logos, portraits, category art, or assets. Reinterpret structure only.

## Transferable ideas for this site

### P1 — Home: selected work before contributions
A compact three-row "selected work" section between the hero and the GitHub calendar. Name, one-line description, stack, external links, small 16:9 thumbnail. Use Symphony, Toofan, Tez (breadth: linux ecosystem, TUI, game). Link out to `/projects` for the full wheel. No videos, no extra JS, no duplicated card grid. This fixes the current order (identity → maintenance metrics → experience; actual work is one click away).

### P1 — Visible page titles on inner pages
`/projects` and `/blog` currently have `sr-only` h1s and start with filters. Add a terminal prompt + visible 28–36px title + one-line intro, matching `/gears` (`$ cat setup.yml`). Keep the existing filter row directly under it. This gives orientation and a designed page opening.

### P1 — Hero hierarchy, without changing its content
Keep the portrait, stack chips, socials, and actions. Lift the name from 24/30px to 30/48px and the intro from 14px to 15/16px. The portrait and name should read as one composition rather than the portrait dominating a small wordmark.

### P2 — Blog archive polish
Visible `writing` heading and a one-line intro. Keep the existing date/title rows and filters; add a small index number and move the date to the right on ≥sm so the rows scan like an editorial archive. Do not add cards or hover-only metadata.

### P2 — Air + contrast
Raise `--color-muted-foreground` from `#7c6f64` (3.97:1) to `#928374` (~5.3:1) and `--color-terminal-dim` from `#7a736a` to `#8a8178` for AA-ish secondary text. Increase home section padding from 24px to 32–48px desktop. Do not flatten the hierarchy or change the gruvbox accent set. Body/prose size stays as-is unless a specific page is unreadable.

### P2 — Focus visibility
Give the projects wheel stage/active card a visible `focus-visible` treatment and keep keyboard behavior. No visual redesign required.

## Deferred / rejected

- Stack show-more or muted stack chips: needs user approval; the colored chips are an approved part of the hero.
- Wheel/list toggle, sticky preview rail, phone mockup, image-led inner-page banners, footer redesign, profile card: not in this pass. More feature surface, not needed for the current hierarchy fix.
- Replacing the wheel or the ASCII portrait: no.

## Experiments

- **Hand-drawn hero underline (2026-10-25, rejected)**: a decorative terminal-green SVG stroke under `amit` in the hero, inspired by Tanuj's hand-made accents. Rejected and removed by the user; the SVG is reverted from `src/pages/index.astro`. Do not reintroduce it.
- **Ascii nameplate (2026-10-25, dropped)**: the nameplate/Tux replacement was dropped because the user wants a Tanuj-like minimal intro with a plain name, short intro, and few links — no portrait, stack chips, status card, or big prompt. Keep the terminal font/identity.

## Implementation checklist

- [x] `src/pages/index.astro`: selected work section rejected/removed; hero name/intro sizes + section spacing retained.
- [x] `src/pages/projects.astro`: visible prompt/title/intro rejected/reverted to compact sr-only h1 + filter row; wheel/grid untouched.
- [x] `src/pages/blog/index.astro`: visible header + numbered rows + right-aligned date rejected/reverted to the previous date-left/title-right layout.
- [x] `src/styles/global.css`: muted/dim contrast tokens retained.
- [ ] `src/components/ProjectsWheel.tsx`: visible focus treatment on the interactive stage — pending.
- [ ] Verify desktop 1440 + mobile 390, gate, `dev:reset`, update PROGRESS. Do not commit without user OK.
