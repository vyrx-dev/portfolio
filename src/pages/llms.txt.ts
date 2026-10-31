import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { getExcerpt, isPublished, sortPosts } from "../lib/blogPosts";

export const GET: APIRoute = async (context) => {
  const site = context.site ?? new URL("https://heyamit.dev");
  const posts = sortPosts((await getCollection("blog")).filter(isPublished));
  const url = (path: string): string => new URL(path, site).href;

  const lines = [
    "# amit",
    "",
    "> backend engineer. terminal tools and mobile apps. oss lover.",
    "",
    "## pages",
    "",
    `- [home](${url("/")}): flutter apps, TUI tools, neovim plugins, and open source.`,
    `- [projects](${url("/projects")}): things amit has built, with source and live links.`,
    `- [blog](${url("/blog")}): writing about linux, dev tools and whatever is breaking this week.`,
    `- [gears](${url("/gears")}): the hardware, software, and setup amit uses day to day.`,
    "",
    "## blog posts",
    "",
    ...posts.map(
      (post) => `- [${post.data.title}](${url(`/blog/${post.id}`)}): ${getExcerpt(post)}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
