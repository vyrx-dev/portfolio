import { personalPages } from "../content/personal";
import { site } from "../config/site";

// Underscored slugs reserve the existing post image URLs for articles.
export const pageCards = [
  { path: "/", slug: "_site", label: "home" },
  ...[
    "blog",
    "projects",
    "gears",
    "photos",
    "support",
    "contributions",
    "404",
    ...personalPages.map((page) => page.slug),
  ].map((label) => ({
    path: `/${label}`,
    slug: `_${label}`,
    label,
  })),
];

export function pageCard(path: string) {
  const card = pageCards.find((item) => item.path === path);
  return card
    ? { image: `/og/${card.slug}.png`, alt: `${site.fullName} · ${card.label}` }
    : { image: site.seo.ogImage, alt: site.seo.ogImageAlt };
}
