import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;
export type ProjectData = Project["data"];

export const getProjects = async (): Promise<Project[]> =>
  (await getCollection("projects")).sort(
    (a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id),
  );

export const getFeaturedProjects = async (): Promise<Project[]> =>
  (await getProjects()).filter((project) => project.data.featured);

export const getProjectSlugs = async (): Promise<string[]> =>
  (await getProjects()).map((project) => project.id);
