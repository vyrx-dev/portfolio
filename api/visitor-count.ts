export const config = { runtime: "edge" };

export default async function handler(req: Request) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return Response.json({ count: null });
  }

  try {
    const key = "visitor_count";
    const isPost = req.method === "POST";
    const endpoint = isPost ? `${url}/incr/${key}` : `${url}/get/${key}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });

    const data = await res.json();
    const count = isPost ? data.result : parseInt(data.result) || 0;

    return Response.json({ count });
  } catch {
    return Response.json({ count: null });
  }
}
