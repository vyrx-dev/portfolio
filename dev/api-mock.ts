import type { ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";

export const apiPlugin = () => ({
  name: "api-middleware",
  configureServer(server: ViteDevServer) {
    // /api/send — mock email
    server.middlewares.use(
      "/api/send",
      (req: IncomingMessage, res: ServerResponse) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }

        let body = "";
        req.on("data", (chunk: Buffer) => (body += chunk.toString()));
        req.on("end", () => {
          try {
            const data = JSON.parse(body);
            console.log("[DEV] Mock email sent:", {
              to: "theamit.969@gmail.com",
              from: data.email,
              subject: data.subject,
              message: data.message?.slice(0, 100) + "...",
            });
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ success: true, dev: true, data: { id: "dev-mock-email-id" } }));
          } catch {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Invalid request" }));
          }
        });
      }
    );

    // /api/coding-status — realistic mock so the component renders in local dev
    server.middlewares.use(
      "/api/coding-status",
      (_req: IncomingMessage, res: ServerResponse) => {
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            status: {
              is_live: true,
              total_today: "7 hrs 42 mins",
              today_projects: [
                { name: "portfolio", text: "3 hrs 15 mins", percent: 42 },
                { name: "toofan", text: "2 hrs 05 mins", percent: 27 },
                { name: "dotfiles", text: "1 hr 20 mins", percent: 17 },
                { name: "nvim-config", text: "48 mins", percent: 10 },
                { name: "scripts", text: "14 mins", percent: 4 },
              ],
              week_total: "99 hrs 99 mins",
              week_languages: [
                { name: "BrainFuck", percent: 50, text: "49 hrs" },
                { name: "COBOL", percent: 30, text: "30 hrs" },
                { name: "Assembly", percent: 20, text: "20 hrs" },
              ],
              week_additions: 9999,
              week_deletions: 1111,
              ai_additions: 8888,
              ai_deletions: 2222,
            },
          })
        );
      }
    );

    server.middlewares.use(
      "/api/github",
      (req: IncomingMessage, res: ServerResponse) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }

        let body = "";
        req.on("data", (chunk: Buffer) => (body += chunk.toString()));
        req.on("end", () => {
          try {
            const data = JSON.parse(body);
            const query = data.query || "";

            let mockPRs: { node: { id: number; title: string; url: string; repository: { nameWithOwner: string }; state: string; createdAt: string; mergedAt?: string; closedAt?: string } }[] = [];

            if (query.includes("is:merged")) {
              mockPRs = [
                {
                  node: {
                    id: 1,
                    title: "add kitty terminal configs for all themes",
                    url: "https://github.com/basecamp/omarchy/pull/42",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-01T00:00:00Z",
                    mergedAt: "2025-06-02T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 101,
                    title: "fix theme switching lag on macOS",
                    url: "https://github.com/basecamp/omarchy/pull/45",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-05T00:00:00Z",
                    mergedAt: "2025-06-06T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 102,
                    title: "refactor color palette parsing logic",
                    url: "https://github.com/basecamp/omarchy/pull/46",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-07T00:00:00Z",
                    mergedAt: "2025-06-08T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 103,
                    title: "add support for ghostty terminal",
                    url: "https://github.com/basecamp/omarchy/pull/47",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-09T00:00:00Z",
                    mergedAt: "2025-06-10T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 104,
                    title: "fix contrast issues on dark variant",
                    url: "https://github.com/basecamp/omarchy/pull/48",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-11T00:00:00Z",
                    mergedAt: "2025-06-12T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 105,
                    title: "update documentation for v2.0 release",
                    url: "https://github.com/basecamp/omarchy/pull/50",
                    repository: { nameWithOwner: "basecamp/omarchy" },
                    state: "MERGED",
                    createdAt: "2025-06-15T00:00:00Z",
                    mergedAt: "2025-06-16T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 2,
                    title: "fix duplicate directory creation bug",
                    url: "https://github.com/ViscousPot/GitSync/pull/15",
                    repository: { nameWithOwner: "ViscousPot/GitSync" },
                    state: "MERGED",
                    createdAt: "2025-05-01T00:00:00Z",
                    mergedAt: "2025-05-03T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 3,
                    title: "add gruvbox-material dark preset",
                    url: "https://github.com/bjarneo/aether/pull/8",
                    repository: { nameWithOwner: "bjarneo/aether" },
                    state: "MERGED",
                    createdAt: "2025-04-01T00:00:00Z",
                    mergedAt: "2025-04-02T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 4,
                    title: "add kitty terminal template support",
                    url: "https://github.com/bjarneo/tema/pull/5",
                    repository: { nameWithOwner: "bjarneo/tema" },
                    state: "MERGED",
                    createdAt: "2025-03-01T00:00:00Z",
                    mergedAt: "2025-03-02T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 5,
                    title: "polish dark mode UI and responsive layouts",
                    url: "https://github.com/AHS-Mobile-Labs/openpdf_tools/pull/10",
                    repository: { nameWithOwner: "AHS-Mobile-Labs/openpdf_tools" },
                    state: "MERGED",
                    createdAt: "2025-02-01T00:00:00Z",
                    mergedAt: "2025-02-03T00:00:00Z",
                  },
                },
              ];
            } else if (query.includes("is:open")) {
              mockPRs = [
                {
                  node: {
                    id: 3,
                    title: "add gruvbox-material dark preset",
                    url: "https://github.com/bjarneo/aether/pull/8",
                    repository: { nameWithOwner: "bjarneo/aether" },
                    state: "OPEN",
                    createdAt: "2025-09-01T00:00:00Z",
                  },
                },
              ];
            } else if (query.includes("is:closed")) {
              mockPRs = [
                {
                  node: {
                    id: 4,
                    title: "add kitty terminal template support (abandoned)",
                    url: "https://github.com/bjarneo/tema/pull/5",
                    repository: { nameWithOwner: "bjarneo/tema" },
                    state: "CLOSED",
                    createdAt: "2025-03-01T00:00:00Z",
                    closedAt: "2025-03-02T00:00:00Z",
                  },
                },
                {
                  node: {
                    id: 5,
                    title: "wip: polish dark mode UI",
                    url: "https://github.com/AHS-Mobile-Labs/openpdf_tools/pull/10",
                    repository: { nameWithOwner: "AHS-Mobile-Labs/openpdf_tools" },
                    state: "CLOSED",
                    createdAt: "2025-02-01T00:00:00Z",
                    closedAt: "2025-02-03T00:00:00Z",
                  },
                },
              ];
            }

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                data: {
                  search: {
                    edges: mockPRs,
                    pageInfo: { hasNextPage: false, endCursor: null },
                  },
                },
              })
            );
          } catch {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Invalid request" }));
          }
        });
      }
    );
  },
});
