import { getCollection } from "astro:content";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import type { ReactElement } from "react";
import type { APIRoute } from "astro";
import { site } from "../../config/site";
import { isPublished } from "../../lib/blogPosts";

const FONT_DIR = "src/assets/fonts/og";
const regular = readFileSync(`${FONT_DIR}/JetBrainsMono-Regular.ttf`);
const bold = readFileSync(`${FONT_DIR}/JetBrainsMono-Bold.ttf`);

interface OgProps {
  title: string;
  date: string;
  slug: string;
}

const titleSize = (title: string): number => {
  if (title.length > 110) return 36;
  if (title.length > 80) return 44;
  if (title.length > 55) return 52;
  return 64;
};

export async function getStaticPaths() {
  const posts = (await getCollection("blog")).filter(isPublished);
  return posts.map((post) => ({
    params: { slug: post.id },
    props: {
      title: post.data.title,
      date: post.data.date.toISOString().slice(0, 10),
      slug: post.id,
    },
  }));
}

const card = (title: string, date: string, slug: string): ReactElement => ({
  type: "div",
  key: null,
  props: {
    style: {
      display: "flex",
      boxSizing: "border-box",
      flexDirection: "column",
      justifyContent: "space-between",
      width: "1200px",
      height: "630px",
      padding: "72px 80px",
      backgroundColor: "#0d0e0f",
      color: "#d4be98",
      fontFamily: "JetBrains Mono",
    },
    children: [
      {
        type: "div",
        props: {
          style: {
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "22px",
            color: "#7c6f64",
          },
          children: [
            {
              type: "div",
              props: {
                style: { display: "flex", gap: "10px" },
                children: ["#3c3836", "#3c3836", "#3c3836"].map((bg) => ({
                  type: "div",
                  props: {
                    style: {
                      width: "14px",
                      height: "14px",
                      borderRadius: "9999px",
                      backgroundColor: bg,
                    },
                  },
                })),
              },
            },
            { type: "div", props: { children: `${site.seo.siteName} — ~/blog` } },
          ],
        },
      },
      {
        type: "div",
        props: {
          style: {
            display: "flex",
            flexDirection: "column",
            gap: "36px",
            marginTop: "40px",
            flex: "1",
          },
          children: [
            {
              type: "div",
              props: {
                style: { display: "flex", gap: "14px", fontSize: "26px" },
                children: [
                  { type: "div", props: { style: { color: "#b8c572" }, children: "$" } },
                  {
                    type: "div",
                    props: { style: { color: "#7c6f64" }, children: `cat blog/${slug}.md` },
                  },
                ],
              },
            },
            {
              type: "div",
              props: {
                style: {
                  display: "flex",
                  fontSize: `${titleSize(title)}px`,
                  fontWeight: 700,
                  lineHeight: 1.25,
                  color: "#d4be98",
                  maxWidth: "1040px",
                },
                children: title,
              },
            },
          ],
        },
      },
      {
        type: "div",
        props: {
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            paddingTop: "28px",
            borderTop: "1px solid #3c3836",
            fontSize: "24px",
          },
          children: [
            { type: "div", props: { style: { color: "#7c6f64" }, children: date } },
            { type: "div", props: { style: { color: "#b8c572" }, children: site.seo.siteName } },
          ],
        },
      },
    ],
  },
});

export const GET: APIRoute<OgProps> = async ({ props }) => {
  const svg = await satori(card(props.title, props.date, props.slug), {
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
