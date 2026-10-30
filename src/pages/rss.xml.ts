import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { getExcerpt, sortPosts } from "../lib/blogPosts";

export const GET: APIRoute = async (context) => {
  const posts = sortPosts(await getCollection("blog"));
  return rss({
    title: "amit — blog",
    description: "posts about linux, dev tools and whatever i'm breaking this week.",
    site: context.site ?? "https://heyamit.dev",
    trailingSlash: false,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: getExcerpt(post),
      link: `/blog/${post.id}`,
    })),
  });
};
