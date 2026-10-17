import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://heyamit.dev",
  output: "static",
  integrations: [react(), sitemap()],
  server: { host: true, port: 8080 },
  vite: { plugins: [tailwindcss()] },
});
