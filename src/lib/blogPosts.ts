import type { CollectionEntry } from "astro:content";

const firstSentence = (md: string): string => {
  const plain = md
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!\[.*?\]\(.*?\)/g, "")
    .replace(/\[([^\]]*)\]\(.*?\)/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/[*_~>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return "";
  if (plain.length <= 150) return plain;
  const cut = plain.slice(0, 150);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space === -1 ? 150 : space)}…`;
};

export const getExcerpt = (post: CollectionEntry<"blog">): string =>
  post.data.excerpt ?? firstSentence(post.body ?? "");

export const getOgCardPath = (post: CollectionEntry<"blog">): string => `/og/${post.id}.png`;

export const formatDate = (date: Date): string => date.toISOString().slice(0, 10);

export const isPublished = (post: CollectionEntry<"blog">): boolean => !post.data.draft;

export const sortPosts = (posts: CollectionEntry<"blog">[]): CollectionEntry<"blog">[] =>
  [...posts].sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
    return a.data.date < b.data.date ? 1 : -1;
  });

export const sortPostsByDate = (posts: CollectionEntry<"blog">[]): CollectionEntry<"blog">[] =>
  [...posts].sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

const readerDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export const readingDate = (date: Date) => readerDate.format(date);
