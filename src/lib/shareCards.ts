import { site } from "../config/site";

const CARD_VERSION = 5;

export const shareCardPath = (slug: string): string => `/og/${slug}.png?v=${CARD_VERSION}`;

// Underscored slugs reserve the existing post image URLs for articles.
export const pageCards = [
  { path: "/", slug: "_site", label: "home" },
  { path: "/blog", slug: "_blog", label: "blog" },
  { path: "/projects", slug: "_projects", label: "projects" },
  { path: "/gears", slug: "_gears", label: "gears" },
  { path: "/photos", slug: "_photos", label: "photos" },
  { path: "/support", slug: "_support", label: "support" },
  { path: "/contributions", slug: "_contributions", label: "contributions" },
  { path: "/404", slug: "_404", label: "404" },
  { path: "/archives", slug: "_archives", label: "archives" },
];

export function pageCard(path: string) {
  const card = pageCards.find((item) => item.path === path);
  return card
    ? { image: shareCardPath(card.slug), alt: `${site.fullName} · ${card.label}` }
    : { image: site.seo.ogImage, alt: site.seo.ogImageAlt };
}
