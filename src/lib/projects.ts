import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;

export const getProjects = async (): Promise<Project[]> =>
  (await getCollection("projects")).sort(
    (a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id),
  );
