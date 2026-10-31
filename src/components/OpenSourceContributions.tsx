import { Fragment, useEffect, useState, useRef, useCallback, useMemo } from "react";
import { ExternalLink, ChevronDown } from "lucide-react";
import GithubIcon from "./GithubIcon";

interface PR {
  id: number;
  title: string;
  url: string;
  repository: { nameWithOwner: string };
  state: string;
  createdAt: string;
  mergedAt?: string;
  closedAt?: string;
}

type SearchEdge = { node: PR };

type GitHubResponse = {
  data?: {
    search?: {
      edges?: Array<SearchEdge | null>;
      pageInfo?: { hasNextPage: boolean; endCursor: string | null };
    };
  };
};

type FilterType = "merged" | "open" | "closed";

const INITIAL_COUNT = 4;
const MAX_PRS = 100;
const CACHE_VERSION = "v5";

function cacheKey(type: FilterType) {
  return `pr_cache_${CACHE_VERSION}_${type}`;
}

function readCache(type: FilterType): PR[] | null {
  try {
    const raw = localStorage.getItem(cacheKey(type));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeCache(type: FilterType, prs: PR[]) {
  try {
    localStorage.setItem(cacheKey(type), JSON.stringify(prs));
  } catch {
    return;
  }
}

const STATE_COLORS: Record<string, string> = {
  MERGED: "bg-terminal-purple",
  OPEN: "bg-terminal",
  CLOSED: "bg-terminal-red",
};

const OpenSourceContributions = () => {
  const [prsByType, setPrsByType] = useState<Record<FilterType, PR[]>>({
    merged: [],
    open: [],
    closed: [],
  });
  const [loadedTypes, setLoadedTypes] = useState<Set<FilterType>>(new Set());
  const [activeTab, setActiveTab] = useState<FilterType>("merged");
  const [expanded, setExpanded] = useState(false);
  const fetchedRef = useRef(false);

  const fetchPRs = useCallback(async (type: FilterType) => {
    const cached = readCache(type);
    if (cached) {
      setPrsByType((prev) => ({ ...prev, [type]: cached }));
      setLoadedTypes((prev) => new Set(prev).add(type));
    }

    try {
      const allEdges: Array<SearchEdge | null> = [];
      let after: string | null = null;
      let hasNext = true;

      while (hasNext && allEdges.length < MAX_PRS) {
        const res = await fetch("/api/github", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filter: type, after }),
        });

        const data = (await res.json()) as GitHubResponse;
        const search = data.data?.search;

        if (!search?.edges) break;

        allEdges.push(...search.edges.slice(0, MAX_PRS - allEdges.length));
        after = search.pageInfo?.endCursor ?? null;
        hasNext = Boolean(search.pageInfo?.hasNextPage && after);
      }

      if (allEdges.length > 0) {
        const prs = allEdges
          .flatMap((e) => (e?.node ? [e.node] : []))
          .sort((a, b) => {
            const da = new Date(b.mergedAt || b.closedAt || b.createdAt).getTime();
            const db = new Date(a.mergedAt || a.closedAt || a.createdAt).getTime();
            return da - db;
          });
        setPrsByType((prev) => ({ ...prev, [type]: prs }));
        writeCache(type, prs);
      }

      setLoadedTypes((prev) => new Set(prev).add(type));
    } catch {
      setLoadedTypes((prev) => new Set(prev).add(type));
    }
  }, []);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchPRs("merged");
  }, [fetchPRs]);

  const currentPRs = prsByType[activeTab];

  const groupedRepos = useMemo(() => {
    const grouped = currentPRs.reduce(
      (acc, pr) => {
        const repo = pr.repository.nameWithOwner;
        if (!acc[repo]) acc[repo] = [];
        acc[repo].push(pr);
        return acc;
      },
      {} as Record<string, PR[]>,
    );
    return Object.entries(grouped);
  }, [currentPRs]);

  const isLoaded = loadedTypes.has(activeTab);
  const visibleRepos = expanded ? groupedRepos : groupedRepos.slice(0, INITIAL_COUNT);
  const hasMore = groupedRepos.length > INITIAL_COUNT;

  const tabs: FilterType[] = ["merged", "open", "closed"];

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          <span className="text-terminal">$</span> cat contributions.md
        </p>
        <div className="flex items-center gap-3 sm:gap-2">
          {tabs.map((tab, i) => (
            <Fragment key={tab}>
              {i > 0 && (
                <span key={`sep-${tab}`} className="text-xs text-border">
                  /
                </span>
              )}
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setExpanded(false);
                  if (!loadedTypes.has(tab)) fetchPRs(tab);
                }}
                aria-pressed={activeTab === tab}
                className={`cursor-pointer text-[11px] transition-colors duration-150 ${
                  activeTab === tab
                    ? "text-terminal"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
              </button>
            </Fragment>
          ))}
        </div>
      </div>

      {!isLoaded && currentPRs.length === 0 ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i}>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-4 w-4 animate-pulse rounded-full bg-border" />
                <div className="h-4 w-40 animate-pulse rounded bg-border/60" />
              </div>
              <div className="relative ml-2 space-y-4 border-l border-border/50 pb-2 pl-4">
                <div className="flex flex-col gap-2">
                  <div className="h-3.5 w-3/4 animate-pulse rounded bg-border/60" />
                  <div className="h-3 w-1/4 animate-pulse rounded bg-border/40" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : currentPRs.length > 0 ? (
        <>
          <div className="space-y-1">
            {visibleRepos.map(([repoName, prs]) => (
              <RepoGroup key={repoName} repoName={repoName} prs={prs} />
            ))}
          </div>

          {hasMore && (
            <button
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              className="mx-auto mt-4 flex cursor-pointer items-center gap-1.5 text-xs text-muted-foreground transition-colors duration-150 hover:text-terminal"
            >
              <ChevronDown className={`h-3.5 w-3.5 ${expanded ? "rotate-180" : ""}`} />
              {expanded ? "show less" : `${groupedRepos.length - INITIAL_COUNT} more repos`}
            </button>
          )}
        </>
      ) : (
        <p className="py-4 text-center text-xs text-muted-foreground">no pull requests found</p>
      )}
    </section>
  );
};

const RepoGroup = ({ repoName, prs }: { repoName: string; prs: PR[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mb-4 last:mb-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="group flex w-full cursor-pointer items-center gap-2 py-1.5 text-left"
      >
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "" : "-rotate-90"
          }`}
        />
        <GithubIcon className="h-4 w-4 flex-shrink-0 text-muted-foreground transition-colors group-hover:text-terminal" />
        <span className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-terminal">
          {repoName}
        </span>
        <span className="ml-auto font-mono text-[10px] text-terminal-dim">{prs.length}</span>
      </button>

      {isOpen && (
        <div className="relative mt-2 ml-6 sm:ml-[34px]">
          {prs.map((pr, i) => {
            const isLast = i === prs.length - 1;
            return (
              <div key={pr.id} className="relative flex gap-2 pb-2 sm:gap-3">
                {!isLast && (
                  <div className="absolute top-3 -bottom-[16px] left-[4px] w-px bg-terminal-dim/30 sm:left-[5px]" />
                )}
                <div
                  className={`relative z-10 mt-[8px] h-[9px] w-[9px] flex-shrink-0 rounded-full border-[2px] border-background sm:mt-[10px] sm:h-[11px] sm:w-[11px] ${STATE_COLORS[pr.state]}`}
                />
                <a
                  href={pr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/pr flex min-w-0 flex-1 items-center gap-2 py-1 sm:px-1.5 sm:py-1.5"
                >
                  <span className="truncate text-xs text-foreground transition-colors duration-150 group-hover/pr:text-terminal sm:text-sm">
                    {pr.title}
                  </span>
                  <ExternalLink className="h-3 w-3 flex-shrink-0 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/pr:opacity-100" />
                </a>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OpenSourceContributions;
