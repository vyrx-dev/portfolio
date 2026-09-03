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
  },
});
