import { getCollection } from "astro:content";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import type { APIRoute } from "astro";
import { site } from "../../config/site";
import { getProjects } from "../../lib/projects";
import { isPublished } from "../../lib/blogPosts";

const FONT_DIR = "src/assets/fonts/og";
const regular = readFileSync(`${FONT_DIR}/JetBrainsMono-Regular.ttf`);
const bold = readFileSync(`${FONT_DIR}/JetBrainsMono-Bold.ttf`);

interface OgProps {
  title: string;
  subtitle: string;
}

export async function getStaticPaths() {
  const posts = (await getCollection("blog")).filter(isPublished);
  return [
    {
      params: { slug: "_site" },
      props: { title: site.seo.title, subtitle: "Terminal tools, mobile apps and Linux" },
    },
    ...(await getProjects())
      .filter(({ data }) => data.featured)
      .map(({ id, data }) => ({
        params: { slug: `project-${id}` },
        props: { title: data.title, subtitle: data.tagline },
      })),
    ...posts.map((post) => ({
      params: { slug: post.id },
      props: {
        title: post.data.title,
        subtitle: post.data.date.toISOString().slice(0, 10),
      },
    })),
  ];
}

const card = ({ title, subtitle }: OgProps) =>
  createElement(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        width: "1200px",
        height: "630px",
        padding: "72px 80px",
        backgroundColor: "#1d2021",
        color: "#ebdbb2",
        fontFamily: "JetBrains Mono",
      },
    },
    createElement("div", { style: { fontSize: 32, color: "#b8bb26" } }, site.seo.siteName),
    createElement(
      "div",
      {
        style: {
          fontWeight: 700,
          lineHeight: 1.2,
          fontSize: title.length > 100 ? 40 : title.length > 55 ? 52 : 64,
        },
      },
      title,
    ),
    createElement("div", { style: { fontSize: 30, color: "#83a598" } }, subtitle),
  );

export const GET: APIRoute<OgProps> = async ({ props }) => {
  const svg = await satori(card(props), {
    width: 1200,
    height: 630,
    fonts: [
      { name: "JetBrains Mono", data: regular, weight: 400, style: "normal" },
      { name: "JetBrains Mono", data: bold, weight: 700, style: "normal" },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
