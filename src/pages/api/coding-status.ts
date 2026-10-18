import type { APIRoute } from "astro";
import { codingStatusMock } from "../../lib/devMocks";

export const prerender = false;

interface WakaLang {
  name: string;
  percent: number;
  text: string;
}

export const GET: APIRoute = async () => {
  const apiKey = process.env.WAKATIME_API_KEY;

  if (!apiKey) {
    if (import.meta.env.DEV) {
      return Response.json({ status: codingStatusMock });
    }
    return Response.json(
      { status: null, error: "WAKATIME_API_KEY not configured" },
      { status: 503 }
    );
  }

  const authHeader = { Authorization: `Basic ${btoa(apiKey)}` };

  try {
    // fetch both endpoints in parallel — no extra latency
    const [todayRes, weekRes] = await Promise.all([
      fetch("https://api.wakatime.com/api/v1/users/current/status_bar/today", {
        headers: authHeader,
      }),
      fetch("https://api.wakatime.com/api/v1/users/current/stats/last_7_days", {
        headers: authHeader,
      }).catch(() => null), // week stats are optional — don't fail if this errors
    ]);

    if (todayRes.status === 401) {
      return Response.json({ status: null, error: "invalid API key" }, { status: 401 });
    }
    if (todayRes.status === 429) {
      return Response.json(
        { status: null, error: "rate limited — try again later" },
        { status: 429 }
      );
    }
    if (!todayRes.ok) {
      return Response.json(
        { status: null, error: `wakatime returned ${todayRes.status}` },
        { status: 502 }
      );
    }

    const todayJson = await todayRes.json();
    const weekJson = weekRes?.ok ? await weekRes.json() : null;

    const today = todayJson.data;
    const week = weekJson?.data ?? null;

    const totalSeconds = today?.grand_total?.total_seconds ?? 0;
    const cachedAt = todayJson.cached_at ? new Date(todayJson.cached_at).getTime() : 0;
    const isLive = totalSeconds > 0 && Date.now() - cachedAt < 15 * 60 * 1000;

    const weekLanguages = ((week?.languages ?? []) as WakaLang[])
      .slice(0, 3)
      .map((l) => ({
        name: l.name,
        percent: Math.round(l.percent),
        text: l.text,
      }));

    // today's project breakdown — filter minor noise
    const todayProjects = (
      (today?.projects ?? []) as { name: string; total_seconds: number; text: string; percent: number }[]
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
        headers: {
          "Cache-Control": "s-maxage=120, stale-while-revalidate=60",
        },
      }
    );
  } catch {
    return Response.json(
      { status: null, error: "failed to reach wakatime" },
      { status: 502 }
    );
  }
};
