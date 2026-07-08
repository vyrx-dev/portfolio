// Blog posts live as Markdown files in src/content/blog/. To add a post, drop a
// new <slug>.md file there with frontmatter — it shows up automatically.
//
//   ---
//   title: My post title
//   date: 2026-06-01
//   excerpt: One line shown in the blog list.
//   mediumUrl: https://medium.com/...   (optional — adds a "Read on Medium" link)
//   pinned: true                        (optional — keeps it at the top of the list)
//   ---
//
//   Markdown body here...

export type Post = {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  excerpt: string;
  mediumUrl?: string;
  ogImage?: string;
  pinned: boolean;
  content: string;
};

type Frontmatter = {
  title?: string;
  date?: string;
  excerpt?: string;
  readTime?: string;
  mediumUrl?: string;
  ogImage?: string;
  pinned?: string;
};

const parse = (raw: string): { data: Frontmatter; body: string } => {
  const match = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {}, body: raw };

  const data: Record<string, string> = {};
  for (const line of match[1].split("\n")) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    data[key] = value.replace(/^["']|["']$/g, "");
  }
  return { data: data as Frontmatter, body: match[2] };
};

const readingTime = (text: string): string => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
};

// Grab the first ![...](...) image from the markdown body for OG previews.
const firstImage = (md: string): string | undefined => {
  const m = /!\[.*?\]\((.*?)\)/.exec(md);
  return m?.[1] || undefined;
};

const files = import.meta.glob("../content/blog/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const POSTS: Post[] = Object.entries(files)
  .map(([path, raw]) => {
    const slug = path.split("/").pop()!.replace(/\.md$/, "");
    const { data, body } = parse(raw);
    return {
      slug,
      title: data.title ?? slug,
      date: data.date ?? "",
      excerpt: data.excerpt ?? "",
      readTime: data.readTime ?? readingTime(body),
      mediumUrl: data.mediumUrl || undefined,
      ogImage: data.ogImage || firstImage(body),
      pinned: data.pinned === "true",
      content: body.trim(),
    };
  })
  // pinned first, then newest by date
  .sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return a.date < b.date ? 1 : -1;
  });

export const getPost = (slug: string): Post | undefined =>
  POSTS.find((p) => p.slug === slug);
