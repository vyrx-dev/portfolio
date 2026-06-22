export const config = { runtime: "edge" };

export default async function handler() {
  const apiKey = process.env.WAKATIME_API_KEY;

  if (!apiKey) {
    return Response.json(
      { status: null, error: "WAKATIME_API_KEY not configured" },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(
      "https://api.wakatime.com/api/v1/users/current/status_bar/today",
      {
        headers: {
          Authorization: `Basic ${btoa(apiKey)}`,
        },
      }
    );

    if (res.status === 429) {
      return Response.json(
        { status: null, error: "rate limited — try again later" },
        { status: 429 }
      );
    }

    if (res.status === 401) {
      return Response.json(
        { status: null, error: "invalid API key" },
        { status: 401 }
      );
    }

    if (!res.ok) {
      return Response.json(
        { status: null, error: `wakatime returned ${res.status}` },
        { status: 502 }
      );
    }

    const json = await res.json();
    const data = json.data;

    const totalSeconds = data?.grand_total?.total_seconds ?? 0;
    const codedToday = totalSeconds > 0;

    const cachedAt = json.cached_at ? new Date(json.cached_at).getTime() : 0;
    const now = Date.now();
    
    // Increased the threshold to 15 minutes because WakaTime's cache updates lazily
    const isLive = codedToday && now - cachedAt < 15 * 60 * 1000;

    const topProject = data?.projects?.[0]?.name ?? null;
    const topLanguage = data?.languages?.[0]?.name ?? null;

    return Response.json(
      {
        status: {
          is_live: isLive,
          total_today: data?.grand_total?.text ?? "",
          project: topProject,
          language: topLanguage,
          _debug: {
            cached_at: json.cached_at,
            now: new Date(now).toISOString(),
            delta_mins: Math.round((now - cachedAt) / 60000)
          }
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
}
