# API Endpoints

Server endpoints, their env vars, and token handling rules.

All server endpoints live in `src/pages/api/` and run via the Vercel adapter:

- `send.ts` — contact form (Resend email). Env: `RESEND_API_KEY`
- `coding-status.ts` — WakaTime coding status badge. Env: `WAKATIME_API_KEY` (badge hides itself if missing)
- `github.ts` — open-source PR list. Accepts `{ filter, after }`, builds the GraphQL query server-side. Env: `GITHUB_TOKEN` (empty state if missing)

See `.env.example`. Never expose tokens to the client — the GitHub endpoint exists precisely so the token stays server-side.
