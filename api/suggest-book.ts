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

    try {
        const { title, name } = await req.json();
        const book = (title || "").trim();
        const by = (name || "").trim().slice(0, 40);

        if (!book || book.length > 120) {
            return new Response(JSON.stringify({ error: "Invalid title" }), { status: 400 });
        }

        const entry = JSON.stringify({ title: book, name: by || "anonymous", at: Date.now() });
        await redis.lpush("book_suggestions", entry);

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    } catch (err: unknown) {
        return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
    }
}
