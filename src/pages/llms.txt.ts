import { getCollection } from "astro:content";
import type { APIRoute } from "astro";
import { personalPages } from "../content/personal";
import { getProjects } from "../lib/projects";
import { site } from "../config/site";
import { getExcerpt, isPublished, sortPosts } from "../lib/blogPosts";

export const GET: APIRoute = async (context) => {
  const siteUrl = context.site ?? new URL(site.domain);
  const posts = sortPosts((await getCollection("blog")).filter(isPublished));
  const url = (path: string): string => new URL(path, siteUrl).href;

  const projects = await getProjects();
  const lines = [
    `# ${site.fullName}`,
    "",
    `> ${site.seo.description}`,
    "",
    `Stack: ${site.stack.join(", ")}. Contact: ${site.email}`,
    "",
    "## pages",
    "",
    `- [home](${url("/")}): profile and featured work.`,
    `- [photos](${url("/photos")}): personal photo gallery.`,
    `- [open source](${url("/contributions")}): merged pull requests in my projects and others.`,
    ...personalPages.map(
      ({ slug, title, samples }) =>
        `- [${title}](${url("/" + slug)})${samples ? " (sample entries)" : ""}`,
    ),
    `- [support](${url("/support")}): ways to support projects.`,
    `- [projects](${url("/projects")}): things ${site.name} has built, with source and live links.`,
    `- [blog](${url("/blog")}): writing about linux, dev tools and whatever is breaking this week.`,
    `- [RSS](${url("/rss.xml")})`,
    `- [gears](${url("/gears")}): the hardware, software, and setup ${site.name} uses day to day.`,
    "",
    "## Projects",
    "",
    ...projects.map(
      ({ id, data }) =>
        `- [${data.title}](${url("/projects/" + id)}) (${data.tech.join(", ")}): ${data.tagline}${data.repo ? " [Source](" + data.repo + ")" : ""}`,
    ),
    "",
    "## Blog posts",
    "",
    ...posts.map(
      (post) => `- [${post.data.title}](${url(`/blog/${post.id}`)}): ${getExcerpt(post)}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
