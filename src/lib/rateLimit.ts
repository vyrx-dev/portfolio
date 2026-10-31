type RateLimitOptions = {
  windowMs: number;
  limit: number;
};

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export type RateLimiter = {
  check(request: Request): RateLimitResult;
};

const MAX_TRACKED_KEYS = 5000;

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const firstForwarded = forwarded?.split(",")[0]?.trim();
  if (firstForwarded) return firstForwarded;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

// Counters live in the warm serverless instance: sharing them across invocations
// needs a paid store (Redis/KV), which the zero-cost constraint rules out. This
// throttles one instance only, so it is best-effort, never a guarantee.
export function createRateLimit({ windowMs, limit }: RateLimitOptions): RateLimiter {
  const hits = new Map<string, number[]>();

  function prune(now: number) {
    const cutoff = now - windowMs;
    for (const [key, timestamps] of hits) {
      const recent = timestamps.filter((time) => time > cutoff);
      if (recent.length === 0) hits.delete(key);
      else if (recent.length !== timestamps.length) hits.set(key, recent);
    }
  }

  return {
    check(request) {
      const now = Date.now();
      prune(now);

      const key = clientKey(request);
      const timestamps = hits.get(key);

      if (timestamps && timestamps.length >= limit) {
        const oldest = timestamps[0] ?? now;
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)),
        };
      }

      if (timestamps) {
        timestamps.push(now);
      } else {
        // Bounded map: drop the earliest key instead of growing without limit.
        if (hits.size >= MAX_TRACKED_KEYS) {
          const oldestKey = hits.keys().next().value;
          if (oldestKey !== undefined) hits.delete(oldestKey);
        }
        hits.set(key, [now]);
      }

      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
