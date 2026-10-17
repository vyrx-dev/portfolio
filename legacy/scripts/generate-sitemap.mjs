import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DOMAIN = "https://heyamit.dev";
const BLOG_DIR = join(process.cwd(), "src/content/blog");
const OUT = join(process.cwd(), "public/sitemap.xml");

// Static pages get no lastmod — their "modified date" would move on every
// redeploy, which trains Google to ignore the field. Posts use their real
// publish date from frontmatter.
const pages = ["/", "/projects", "/blog", "/gears"];

const urls = [];
for (const path of pages) {
  urls.push({ path, lastmod: "" });
}

for (const file of readdirSync(BLOG_DIR)) {
  if (!file.endsWith(".md")) continue;
  const markdown = readFileSync(join(BLOG_DIR, file), "utf8");
  const match = /^date:\s*(.+)$/m.exec(markdown);
  urls.push({
    path: `/blog/${file.replace(/\.md$/, "")}`,
    lastmod: match ? match[1].trim() : "",
  });
}

const urlBlocks = urls.map((url) => {
  const loc = `    <loc>${DOMAIN}${url.path}</loc>`;
  const lastmod = url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : "";
  return `  <url>\n${loc}${lastmod}\n  </url>`;
});

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urlBlocks,
  "</urlset>",
  "",
].join("\n");

writeFileSync(OUT, xml);
console.log(`wrote ${urls.length} urls to public/sitemap.xml`);