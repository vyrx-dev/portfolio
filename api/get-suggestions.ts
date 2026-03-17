import { Redis } from "@upstash/redis";

export const config = { runtime: "edge" };

const redis = new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export default async function handler(req: Request) {
    if (req.method !== "GET") {
        return new Response(JSON.stringify({ error: "Method Not Allowed" }), { status: 405 });
    }

    try {
        // Get up to 50 most recent suggestions
        const raw = await redis.lrange("book_suggestions", 0, 49);
        const suggestions = raw.map((item) => {
            try {
                return typeof item === "string" ? JSON.parse(item) : item;
            } catch {
                return { title: item, at: 0 };
            }
        });

        return new Response(JSON.stringify({ suggestions }), {
            status: 200,
            headers: {
                "Content-Type": "application/json",
                "Cache-Control": "s-maxage=30, stale-while-revalidate=60",
            },
        });
    } catch (err: unknown) {
        return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
    }
}
