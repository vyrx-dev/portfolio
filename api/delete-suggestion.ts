import { Redis } from "@upstash/redis";

export const config = { runtime: "edge" };

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export default async function handler(req: Request) {
    if (req.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405 });
    }

    // Verify admin secret
    const auth = req.headers.get("Authorization") ?? "";
    const secret = auth.replace("Bearer ", "").trim();
    if (!secret || secret !== process.env.ADMIN_SECRET) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    try {
        const { title, name, at } = await req.json();
        // Reconstruct the exact stored JSON string to match and remove
        const entry = JSON.stringify({ title, name, at });
        const removed = await redis.lrem("book_suggestions", 1, entry);

        return new Response(JSON.stringify({ success: true, removed }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (err: unknown) {
        return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
    }
}
