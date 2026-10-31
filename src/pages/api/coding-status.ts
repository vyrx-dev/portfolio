import type { APIRoute } from "astro";
import { createRateLimit } from "../../lib/rateLimit";

export const prerender = false;

const rateLimit = createRateLimit({ windowMs: 60_000, limit: 60 });

// Global WakaTime totals, identical for every visitor, so a short shared cache is safe.
const CACHE_OK = { "Cache-Control": "public, max-age=30, s-maxage=120, stale-while-revalidate=60" };
const CACHE_NONE = { "Cache-Control": "no-store" };

interface WakaLang {
  name: string;
  percent: number;
  text: string;
}

export const GET: APIRoute = async ({ request }) => {
  const limit = rateLimit.check(request);

  if (!limit.allowed) {
    return Response.json(
      { status: null },
      {
        status: 429,
        headers: { ...CACHE_NONE, "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const apiKey = process.env.WAKATIME_API_KEY;

  if (!apiKey) {
    return Response.json({ status: null }, { status: 503, headers: CACHE_NONE });
  }

  const authHeader = { Authorization: `Basic ${btoa(apiKey)}` };

  try {
    const [todayRes, weekRes] = await Promise.all([
      fetch("https://api.wakatime.com/api/v1/users/current/status_bar/today", {
        headers: authHeader,
      }),
      fetch("https://api.wakatime.com/api/v1/users/current/stats/last_7_days", {
        headers: authHeader,
      }).catch(() => null),
    ]);

    if (!todayRes.ok) {
      return Response.json({ status: null }, { status: 502, headers: CACHE_NONE });
    }

    const todayJson = await todayRes.json();
    const weekJson = weekRes?.ok ? await weekRes.json() : null;

    const today = todayJson.data;
    const week = weekJson?.data ?? null;

    const totalSeconds = today?.grand_total?.total_seconds ?? 0;
    const cachedAt = todayJson.cached_at ? new Date(todayJson.cached_at).getTime() : 0;
    const isLive = totalSeconds > 0 && Date.now() - cachedAt < 15 * 60 * 1000;

    const weekLanguages = ((week?.languages ?? []) as WakaLang[]).slice(0, 3).map((l) => ({
      name: l.name,
      percent: Math.round(l.percent),
      text: l.text,
    }));

    const todayProjects = (
      (today?.projects ?? []) as {
        name: string;
        total_seconds: number;
        text: string;
        percent: number;
      }[]
    )
      .filter((p) => p.total_seconds >= 60)
      .slice(0, 5)
      .map((p) => ({
        name: p.name,
        text: p.text,
        percent: Math.round(p.percent),
      }));

    return Response.json(
      {
        status: {
          is_live: isLive,
          total_today: today?.grand_total?.text ?? "",
          today_projects: todayProjects,
          week_total: week?.human_readable_total ?? null,
          week_languages: weekLanguages,
          week_additions: week?.human_additions ?? null,
          week_deletions: week?.human_deletions ?? null,
          ai_additions: week?.ai_additions ?? null,
          ai_deletions: week?.ai_deletions ?? null,
        },
      },
      {
        headers: CACHE_OK,
      },
    );
  } catch {
    return Response.json({ status: null }, { status: 502, headers: CACHE_NONE });
  }
};
