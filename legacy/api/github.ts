export const config = { runtime: "edge" };

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    return new Response(
      JSON.stringify({ error: "GITHUB_TOKEN not configured", message: "Bad credentials" }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const { query } = await req.json();

    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query }),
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
    return new Response(
      JSON.stringify({ error: "failed to reach github" }),
      { status: 502, headers: { "Content-Type": "application/json" } }
    );
  }
}
