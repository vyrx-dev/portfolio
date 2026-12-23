import type { APIRoute } from "astro";
import { contributions } from "../../lib/contributions";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const changes = await contributions(url.searchParams.get("scope") === "all" ? "all" : "external");
  return Response.json(changes, {
    headers: {
      "Cache-Control": changes.length
        ? "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400"
        : "public, max-age=60",
    },
  });
};
