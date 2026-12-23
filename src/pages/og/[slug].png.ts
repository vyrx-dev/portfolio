import { getCollection } from "astro:content";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFileSync } from "node:fs";
import { dirname, isAbsolute, relative, resolve, sep } from "node:path";
import { createElement } from "react";
import type { APIRoute } from "astro";
import sharp from "sharp";
import { site } from "../../config/site";
import { getProjects } from "../../lib/projects";
import { pageCards } from "../../lib/shareCards";
import { isPublished } from "../../lib/blogPosts";

const FONT_DIR = "src/assets/fonts/og";
const regular = readFileSync(`${FONT_DIR}/JetBrainsMono-Regular.ttf`);
const bold = readFileSync(`${FONT_DIR}/JetBrainsMono-Bold.ttf`);

interface OgProps {
  section: string;
  title?: string;
  imagePath?: string;
}

const entryImage = (filePath: string | undefined, image: unknown) => {
  if (!filePath || typeof image !== "string" || !image) return;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(image)) return;
  const directory = dirname(resolve(filePath));
  const file = resolve(directory, image);
  const local = relative(directory, file);
  if (!local || local === ".." || local.startsWith(`..${sep}`) || isAbsolute(local)) return;
  return file;
};

export async function getStaticPaths() {
  const posts = (await getCollection("blog")).filter(isPublished);
  return [
    ...pageCards.map(({ slug, label }) => ({ params: { slug }, props: { section: label } })),
    ...(await getProjects()).map((project) => ({
      params: { slug: `project-${project.id}` },
      props: {
        section: "projects",
        title: project.data.title,
        imagePath: entryImage(
          project.filePath,
          (project.rendered?.metadata?.frontmatter as { image?: string } | undefined)?.image,
        ),
      },
    })),
    ...posts.map((post) => ({
      params: { slug: post.id },
      props: {
        section: "blog",
        title: post.data.title,
        imagePath: entryImage(post.filePath, post.rendered?.metadata?.imagePaths?.[0]),
      },
    })),
  ];
}

const card = ({ section, title }: OgProps) =>
  createElement(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        width: 1200,
        height: 630,
        backgroundColor: "#13151a",
        color: "#e6e8ef",
        fontFamily: "JetBrains Mono",
      },
    },
    createElement(
      "div",
      { style: { display: "flex", alignItems: "center", fontSize: title ? 42 : 60 } },
      createElement("span", { style: { color: "#ff984f", fontWeight: 700, marginRight: 14 } }, "*"),
      `${site.name} · ${section}`,
    ),
    title &&
      createElement(
        "div",
        {
          style: {
            display: "flex",
            maxWidth: 1020,
            marginTop: 34,
            justifyContent: "center",
            textAlign: "center",
            fontSize: title.length > 80 ? 42 : 52,
            lineHeight: 1.32,
            fontWeight: 700,
          },
        },
        title,
      ),
  );

export const GET: APIRoute<OgProps> = async ({ props }) => {
  if (props.imagePath) {
    const png = await sharp(props.imagePath)
      .rotate()
      .resize(1200, 630, { fit: "contain", background: "#13151a" })
      .png()
      .toBuffer();
    return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/png" },
    });
  }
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
