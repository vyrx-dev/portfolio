import type { CollectionEntry } from "astro:content";

export const readingTime = (text: string): string => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min`;
};

export const firstImage = (md: string): string | undefined => {
  const m = /!\[.*?\]\((.*?)\)/.exec(md);
  return m?.[1] || undefined;
};

export const firstSentence = (md: string): string => {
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

export const getOgImage = (post: CollectionEntry<"blog">): string | undefined =>
  post.data.ogImage ?? firstImage(post.body ?? "");

export const getOgImagePath = (post: CollectionEntry<"blog">): string =>
  post.data.ogImage ?? firstImage(post.body ?? "") ?? `/og/${post.id}.png`;

export const formatDate = (date: Date): string => date.toISOString().slice(0, 10);

export const sortPosts = (
  posts: CollectionEntry<"blog">[],
): CollectionEntry<"blog">[] =>
  [...posts].sort((a, b) => {
    if (a.data.pinned !== b.data.pinned) return a.data.pinned ? -1 : 1;
    return a.data.date < b.data.date ? 1 : -1;
  });
