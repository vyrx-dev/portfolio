import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { satteri } from "@astrojs/markdown-satteri";
import { blogMarkdown } from "./src/lib/blogMarkdown.mjs";

export default defineConfig({
  site: "https://heyamit.dev",
  output: "static",
  adapter: vercel(),
  trailingSlash: "never",
  prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
  integrations: [react(), sitemap()],
  server: { host: true, port: 8080 },
  markdown: {
    processor: satteri({ hastPlugins: [blogMarkdown()] }),
    shikiConfig: {
      themes: { light: "gruvbox-light-medium", dark: "gruvbox-dark-medium" },
    },
  },
  fonts: [
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600, 700],
      styles: ["normal"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["ui-monospace", "monospace"],
    },
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.google(),
      weights: [400],
      styles: ["italic"],
    },
  ],
  vite: { plugins: [tailwindcss()] },
});
