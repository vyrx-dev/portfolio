import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { getExcerpt, isPublished, sortPostsByDate } from "../lib/blogPosts";

export const GET: APIRoute = async (context) => {
  const site = context.site ?? new URL("https://heyamit.dev");
  const posts = sortPostsByDate((await getCollection("blog")).filter(isPublished));
  return rss({
    title: "amit — blog",
    description: "posts about linux, dev tools and whatever i'm breaking this week.",
    site,
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: getExcerpt(post),
      link: new URL(`/blog/${post.id}`, site).href,
    })),
  });
};
