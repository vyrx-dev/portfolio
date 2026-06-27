import type { ViteDevServer } from "vite";
import type { IncomingMessage, ServerResponse } from "http";

// In-memory store for local dev suggestions
const devSuggestions: { title: string; name: string; at: number }[] = [];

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

    // /api/suggest-book — mock save
    server.middlewares.use(
      "/api/suggest-book",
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
            const { title, name } = JSON.parse(body);
            if (!title?.trim()) { res.statusCode = 400; res.end(JSON.stringify({ error: "Invalid" })); return; }
            devSuggestions.unshift({ title: title.trim(), name: name?.trim() || "anonymous", at: Date.now() });
            console.log("[DEV] Book suggested:", title.trim());
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ success: true }));
          } catch {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Invalid request" }));
          }
        });
      }
    );

    // /api/delete-suggestion — mock delete
    server.middlewares.use(
      "/api/delete-suggestion",
      (req: IncomingMessage, res: ServerResponse) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method Not Allowed" }));
          return;
        }
        const auth = (req.headers["authorization"] ?? "").replace("Bearer ", "").trim();
        if (!auth) {
          res.statusCode = 401;
          res.end(JSON.stringify({ error: "Unauthorized" }));
          return;
        }
        let body = "";
        req.on("data", (chunk: Buffer) => (body += chunk.toString()));
        req.on("end", () => {
          try {
            const { title, name, at } = JSON.parse(body);
            const idx = devSuggestions.findIndex(
              (s) => s.title === title && s.name === name && s.at === at
            );
            if (idx !== -1) devSuggestions.splice(idx, 1);
            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ success: true }));
          } catch {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: "Invalid request" }));
          }
        });
      }
    );

    // /api/get-suggestions — mock read
    server.middlewares.use(
      "/api/get-suggestions",
      (_req: IncomingMessage, res: ServerResponse) => {
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ suggestions: devSuggestions }));
      }
    );

    // /api/visitor-count — mock counter
    let devVisitorCount = 42;
    server.middlewares.use(
      "/api/visitor-count",
      (req: IncomingMessage, res: ServerResponse) => {
        if (req.method === "POST") devVisitorCount++;
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ count: devVisitorCount }));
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
              total_today: "9 hrs 99 mins",
              today_projects: [
                { name: "mock-project", text: "5 hrs 00 mins", percent: 50 },
                { name: "fake-repo", text: "4 hrs 99 mins", percent: 50 },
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
  },
});
