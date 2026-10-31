import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { site } from "../config/site";
import { getExcerpt, isPublished, sortPostsByDate } from "../lib/blogPosts";

export const GET: APIRoute = async (context) => {
  const siteUrl = context.site ?? new URL(site.domain);
  const posts = sortPostsByDate((await getCollection("blog")).filter(isPublished));
  return rss({
    title: `${site.name} — blog`,
    description: "posts about linux, dev tools and whatever i'm breaking this week.",
    site: siteUrl,
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: getExcerpt(post),
      link: new URL(`/blog/${post.id}`, siteUrl).href,
    })),
  });
};
