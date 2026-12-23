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

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const OG_BACKGROUND = "#111111";
const OG_ACCENT = "#ff6b35";
const OG_TEXT = "#ffffff";

const previewPng = async (imagePath: string): Promise<Buffer> => {
  const meta = await sharp(imagePath).metadata();
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  const rotated = (meta.orientation ?? 1) >= 5;
  const aspect = rotated ? height / width : width / height;
  const { data, info } = await sharp(imagePath)
    .rotate()
    .resize({
      width: OG_WIDTH,
      height: OG_HEIGHT,
      fit: "inside",
      // Keep wide logos and graphics at their natural size instead of stretching them.
      withoutEnlargement: aspect > 2.2,
    })
    .png()
    .toBuffer({ resolveWithObject: true });
  return sharp({
    create: {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      channels: 4,
      background: OG_BACKGROUND,
    },
  })
    .composite([
      {
        input: data,
        left: Math.round((OG_WIDTH - info.width) / 2),
        top: Math.round((OG_HEIGHT - info.height) / 2),
      },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 80, effort: 10 })
    .toBuffer();
};

const card = ({ section, title }: OgProps) =>
  createElement(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        width: OG_WIDTH,
        height: OG_HEIGHT,
        backgroundColor: OG_BACKGROUND,
        color: OG_TEXT,
        fontFamily: "JetBrains Mono",
      },
    },
    createElement(
      "div",
      { style: { display: "flex", alignItems: "center", fontSize: 42 } },
      createElement("span", { style: { color: OG_ACCENT, fontWeight: 700, marginRight: 14 } }, "*"),
      `${site.fullName} · ${section}`,
    ),
    title &&
      createElement(
        "div",
        {
          style: {
            display: "flex",
            maxWidth: 1020,
            marginTop: 30,
            justifyContent: "center",
            textAlign: "center",
            fontSize: title.length > 80 ? 42 : 48,
            lineHeight: 1.25,
            fontWeight: 700,
          },
        },
        title,
      ),
  );

export const GET: APIRoute<OgProps> = async ({ props }) => {
  if (props.imagePath) {
    const png = await previewPng(props.imagePath);
    return new Response(new Uint8Array(png), {
      headers: { "Content-Type": "image/png" },
    });
  }
  const svg = await satori(card(props), {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: [
      { name: "JetBrains Mono", data: regular, weight: 400, style: "normal" },
      { name: "JetBrains Mono", data: bold, weight: 700, style: "normal" },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: OG_WIDTH } }).render().asPng();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png" },
  });
};
