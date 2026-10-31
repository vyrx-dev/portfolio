import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const CACHE_PATH = resolve(process.cwd(), "node_modules/.cache/heyamit-stars.json");
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5000;
const USER_AGENT = "portfolio-build";

const GITHUB_HOSTNAMES = new Set(["github.com", "www.github.com"]);

/**
 * `owner/name` for a repository URL, lowercased so the cache key is stable.
 * Deep links (/blob/, /tree/) and non-GitHub hosts are not repositories.
 */
export const githubRepoSlug = (url?: string): string | null => {
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  if (!GITHUB_HOSTNAMES.has(parsed.hostname.toLowerCase())) return null;

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments.length !== 2) return null;

  return `${segments[0]}/${segments[1].replace(/\.git$/i, "")}`.toLowerCase();
};

type CacheEntry = { stars: number; fetchedAt: number };
type Cache = Record<string, CacheEntry>;

const readCache = (): Cache => {
  try {
    const parsed: unknown = JSON.parse(readFileSync(CACHE_PATH, "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as Cache) : {};
  } catch {
    // a missing or corrupt cache only means a cold build
    return {};
  }
};

const writeCache = (cache: Cache) => {
  try {
    mkdirSync(dirname(CACHE_PATH), { recursive: true });
    writeFileSync(CACHE_PATH, `${JSON.stringify(cache, null, 2)}\n`);
  } catch {
    // a read-only node_modules must not fail the build
  }
};

const warned = new Set<string>();

const warnOnce = (slug: string, reason: string) => {
  if (warned.has(slug)) return;
  warned.add(slug);
  console.warn(`[github-stars] ${slug}: ${reason} — star count hidden.`);
};

const authToken = (): string | undefined => {
  const fromEnvFile = import.meta.env.GITHUB_TOKEN as string | undefined;
  return fromEnvFile || process.env.GITHUB_TOKEN || undefined;
};

const fetchStars = async (slug: string, token?: string): Promise<number | null> => {
  try {
    const response = await fetch(`https://api.github.com/repos/${slug}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": USER_AGENT,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      warnOnce(slug, `HTTP ${response.status}${response.status === 403 ? " (rate limited?)" : ""}`);
      return null;
    }

    const data: unknown = await response.json();
    const count = (data as { stargazers_count?: unknown }).stargazers_count;

    if (typeof count !== "number" || !Number.isFinite(count)) {
      warnOnce(slug, "response has no stargazers_count");
      return null;
    }

    return count;
  } catch (error) {
    warnOnce(slug, error instanceof Error ? error.message : "request failed");
    return null;
  }
};

/**
 * Star counts keyed by `githubRepoSlug`. Repos GitHub refuses (403/404) or that
 * time out are absent, so callers render nothing for them.
 */
export const getRepoStars = async (
  repoUrls: (string | undefined)[],
): Promise<Map<string, number>> => {
  const slugs = [
    ...new Set(repoUrls.map(githubRepoSlug).filter((slug): slug is string => slug !== null)),
  ];

  const stars = new Map<string, number>();
  if (slugs.length === 0) return stars;

  const cache = readCache();
  const now = Date.now();
  const token = authToken();
  let cacheChanged = false;

  await Promise.all(
    slugs.map(async (slug) => {
      const cached = cache[slug];
      const fresh =
        cached &&
        typeof cached.stars === "number" &&
        Number.isFinite(cached.stars) &&
        now - cached.fetchedAt < CACHE_TTL_MS;

      if (fresh) {
        stars.set(slug, cached.stars);
        return;
      }

      const count = await fetchStars(slug, token);
      cacheChanged = true;

      if (count === null) {
        // drop stale entries so the next build retries instead of reusing them
        delete cache[slug];
        return;
      }

      stars.set(slug, count);
      cache[slug] = { stars: count, fetchedAt: now };
    }),
  );

  if (cacheChanged) writeCache(cache);

  return stars;
};
