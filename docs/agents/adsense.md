# AdSense

Ad gating rules — ads stay off everything except blog posts.

- Ads render **only on blog posts**, and only when `ADSENSE_CLIENT` in `src/lib/adsense.ts` is set (it's intentionally empty until the account is approved).
- To enable: set the `ca-pub-…` id, give the two `AdSlot`s in `blog/[slug].astro` real unit ids, and fill in `public/ads.txt`.
- Never place ads on `/`, `/projects`, `/gears` — those stay clean for recruiters.
