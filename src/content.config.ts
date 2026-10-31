import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({
    base: "./src/content/blog",
    pattern: ["**/index.md", "!**/_*/**"],
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      excerpt: z.string().optional(),
      readTime: z.string().optional(),
      ogImage: z.string().optional(),
      pinned: z.boolean().default(false),
      draft: z.boolean().default(false),
      updated: z.coerce.date().optional(),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

const projects = defineCollection({
  loader: glob({
    base: "./src/content/projects",
    pattern: "**/*.md",
    generateId: ({ entry }) => entry.replace(/\/index\.md$/, ""),
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      tagline: z.string(),
      tech: z.array(z.string()),
      image: image(),
      imageAlt: z.string().optional(),
      repo: z.url().optional(),
      live: z.url().optional(),
      video: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      highlights: z.array(z.string()).default([]),
      order: z.number(),
      featured: z.boolean().default(false),
      status: z.enum(["completed", "building", "pending"]).optional(),
      accent: z
        .enum([
          "text-terminal-purple",
          "text-terminal-aqua",
          "text-terminal-yellow",
          "text-terminal-red",
          "text-terminal-orange",
        ])
        .optional(),
    }),
});

export const collections = { blog, projects };
