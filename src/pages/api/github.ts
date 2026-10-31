import type { APIRoute } from "astro";
import { site } from "../../config/site";
import { createRateLimit } from "../../lib/rateLimit";

export const prerender = false;

type FilterType = "merged" | "open" | "closed";

const MAX_BODY_BYTES = 2 * 1024;
const MAX_AFTER_LENGTH = 512;

const rateLimit = createRateLimit({ windowMs: 60_000, limit: 30 });

const SEARCH_QUERIES: Record<FilterType, string> = {
  merged: `author:${site.github} type:pr is:merged`,
  open: `author:${site.github} type:pr is:open`,
  closed: `author:${site.github} type:pr is:closed is:unmerged`,
};

function json(body: unknown, status: number, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...headers },
  });
}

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
  const limit = rateLimit.check(request);

  if (!limit.allowed) {
    return json({ error: "too many requests" }, 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const contentLength = request.headers.get("content-length");

  if (contentLength !== null) {
    const size = Number(contentLength);
    if (!Number.isFinite(size) || size < 0) {
      return json({ error: "invalid content length" }, 400);
    }
    if (size > MAX_BODY_BYTES) {
      return json({ error: "request too large" }, 413);
    }
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return json({ error: "invalid request body" }, 400);
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return json({ error: "invalid request body" }, 400);
  }

  const body = payload as Record<string, unknown>;

  if (!isFilterType(body.filter)) {
    return json({ error: "invalid filter" }, 400);
  }

  const filter = body.filter;

  if (body.after !== undefined && body.after !== null && typeof body.after !== "string") {
    return json({ error: "invalid after" }, 400);
  }

  const after = typeof body.after === "string" && body.after ? body.after : null;

  if (after && after.length > MAX_AFTER_LENGTH) {
    return json({ error: "invalid after" }, 400);
  }

  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return json({ error: "GITHUB_TOKEN not configured" }, 503);
  }

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query: buildQuery(SEARCH_QUERIES[filter], after) }),
    });

    if (!res.ok) {
      console.error("github: request failed", res.status);
      return json({ error: "failed to load contributions" }, 502);
    }

    const data = (await res.json()) as { errors?: unknown };

    if (Array.isArray(data.errors) && data.errors.length > 0) {
      console.error("github: graphql returned errors", JSON.stringify(data.errors).slice(0, 500));
      return json({ error: "failed to load contributions" }, 502);
    }

    return json(data, 200);
  } catch {
    console.error("github: request failed");
    return json({ error: "failed to load contributions" }, 502);
  }
};

export const ALL: APIRoute = async () =>
  new Response(JSON.stringify({ error: "Method Not Allowed" }), {
    status: 405,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      Allow: "POST",
    },
  });
