# Code Style

Code style, UI, and markup conventions — read before writing or editing any code.

- TypeScript strict mode, no `any` types
- `.astro` components for static markup; React (`.tsx`) only for interactive islands
- Islands hydrate with `client:visible` unless there is a concrete reason otherwise — keep page JS minimal (blog posts ship zero framework JS)
- Tailwind CSS for styling — no inline styles, no CSS modules. Use scoped `<style>` blocks only for elements created in client scripts (Tailwind's scanner can't see classes that exist only inside JS strings)
- Lowercase text throughout the UI (matches terminal aesthetic)
- Project names are proper nouns and may start with a capital letter; everything else in the UI stays lowercase
- Component files use PascalCase, data/utility files use kebab-case
- Co-locate page-specific data arrays in the page's frontmatter
- No code comments
- Keep descriptions human-sounding — no corporate speak, no AI slop
- Always use `rel="noopener noreferrer"` on external links

## SEO

- Never add `meta keywords` tag — Google ignores it and it looks amateur
- Keep OG descriptions concise (< 100 characters) — they get truncated on most platforms
