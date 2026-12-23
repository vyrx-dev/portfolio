import { existsSync, readdirSync, readFileSync } from "node:fs";
import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { satteri } from "@astrojs/markdown-satteri";
import { blogMarkdown } from "./src/lib/blogMarkdown.mjs";
import { redirects } from "./src/lib/redirects.mjs";

const SITE_URL = "https://heyamit.dev";
const BLOG_DIR = new URL("./src/content/blog/", import.meta.url);

const frontMatterDate = (source, key) => {
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source)?.[1] ?? "";
  const value = new RegExp(`^${key}:\\s*(.+)$`, "m").exec(frontMatter)?.[1];
  return value ? new Date(value.trim().replace(/^["']|["']$/g, "")) : undefined;
};

// The sitemap integration cannot import astro:content, so read the date fields from the files.
const postLastmod = new Map(
  readdirSync(BLOG_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .flatMap((entry) => {
      const file = new URL(`${entry.name}/index.md`, BLOG_DIR);
      if (!existsSync(file)) return [];
      const source = readFileSync(file, "utf8");
      const lastmod = frontMatterDate(source, "updated") ?? frontMatterDate(source, "date");
      if (!lastmod || Number.isNaN(lastmod.getTime())) return [];
      return [[`${SITE_URL}/blog/${entry.name}`, lastmod.toISOString()]];
    }),
);

export default defineConfig({
  site: SITE_URL,
  output: "static",
  adapter: vercel(),
  trailingSlash: "never",
  redirects,
  integrations: [
    react(),
    sitemap({
      serialize: (item) => {
        const lastmod = postLastmod.get(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
  ],
  server: { host: true },
  markdown: {
    processor: satteri({ hastPlugins: [blogMarkdown()] }),
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
        gruvbox: "gruvbox-dark-medium",
        sepia: "gruvbox-light-medium",
      },
      defaultColor: false,
    },
  },
  fonts: [
    {
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      provider: fontProviders.google(),
      weights: [300, 400, 500, 600, 700],
      styles: ["normal", "italic"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],
  vite: { plugins: [tailwindcss()] },
});
