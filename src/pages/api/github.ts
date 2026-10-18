import type { APIRoute } from "astro";
import { githubMock } from "../../lib/devMocks";

export const prerender = false;

type FilterType = "merged" | "open" | "closed";

const GITHUB_USERNAME = "vyrx-dev";

const SEARCH_QUERIES: Record<FilterType, string> = {
  merged: `author:${GITHUB_USERNAME} type:pr is:merged`,
  open: `author:${GITHUB_USERNAME} type:pr is:open`,
  closed: `author:${GITHUB_USERNAME} type:pr is:closed is:unmerged`,
};

function buildQuery(search: string, after: string | null) {
  const afterArg = after ? `, after: ${JSON.stringify(after)}` : "";
  return `query {
    search(query: "${search}", type: ISSUE, first: 100${afterArg}) {
      edges {
        node {
          ... on PullRequest {
            id
            title
            url
            repository { nameWithOwner }
            state
            createdAt
            mergedAt
            closedAt
          }
        }
      }
      pageInfo { hasNextPage endCursor }
    }
  }`;
}

function isFilterType(value: unknown): value is FilterType {
  return value === "merged" || value === "open" || value === "closed";
}

export const POST: APIRoute = async ({ request }) => {
  const token = process.env.GITHUB_TOKEN;

  if (!token && !import.meta.env.DEV) {
    return new Response(
      JSON.stringify({ error: "GITHUB_TOKEN not configured", message: "Bad credentials" }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body = (await request.json()) as { filter?: unknown; after?: unknown };

    if (!isFilterType(body.filter)) {
      return new Response(JSON.stringify({ error: "invalid filter" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (!token) {
      return new Response(JSON.stringify(githubMock(body.filter)), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const after = typeof body.after === "string" && body.after ? body.after : null;

    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: buildQuery(SEARCH_QUERIES[body.filter], after) }),
    });

    const data = await res.json();

    return new Response(JSON.stringify(data), {
      status: res.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "s-maxage=3600, stale-while-revalidate=1800",
      },
    });
  } catch {
    return new Response(JSON.stringify({ error: "failed to reach github" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const ALL: APIRoute = async () =>
  new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json" },
  });
