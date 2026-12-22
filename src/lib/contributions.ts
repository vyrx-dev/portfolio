import { site } from "../config/site";

const query = `is:pr is:merged is:public author:${site.github} -user:${site.github}`;
export const historyUrl = `https://github.com/pulls?q=${encodeURIComponent(query)}`;

interface SearchResult {
  title: string;
  html_url: string;
  pull_request: { merged_at: string | null };
}

async function fetchMerged() {
  const params = new URLSearchParams({ q: query, sort: "updated", order: "desc", per_page: "100" });
  const response = await fetch(`https://api.github.com/search/issues?${params}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": site.seo.siteName },
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
  const { items }: { items: SearchResult[] } = await response.json();
  // Comments can move an old change to the top of GitHub's updated list.
  return items
    .flatMap(({ title, html_url, pull_request }) => {
      const match = /^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/\d+$/.exec(html_url);
      if (!match || !pull_request.merged_at) return [];
      return [{ repo: match[1], title, url: html_url, merged: pull_request.merged_at }];
    })
    .sort((a, b) => b.merged.localeCompare(a.merged));
}

export type Contribution = Awaited<ReturnType<typeof fetchMerged>>[number];

// Share one in-flight request across the static pages and across warm server requests.
let cache: { expires: number; request: Promise<Contribution[]> } | undefined;
export function contributions() {
  if (!cache || cache.expires <= Date.now()) {
    cache = {
      expires: Date.now() + 3600000,
      request: fetchMerged().catch((error) => {
        console.warn("Could not refresh public contributions", error.message);
        if (cache) cache.expires = Date.now() + 60000;
        return [];
      }),
    };
  }
  return cache.request;
}
