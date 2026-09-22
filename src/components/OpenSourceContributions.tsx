import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { ExternalLink, ChevronDown, Github } from "lucide-react";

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

const GITHUB_USERNAME = "vyrx-dev";
const INITIAL_COUNT = 4;
const MAX_PRS = 100;
const CACHE_VERSION = "v5";

const SEARCH_QUERIES: Record<FilterType, string> = {
  merged: `author:${GITHUB_USERNAME} type:pr is:merged`,
  open: `author:${GITHUB_USERNAME} type:pr is:open`,
  closed: `author:${GITHUB_USERNAME} type:pr is:closed is:unmerged`,
};

function buildQuery(search: string, after: string | null) {
  const afterArg = after ? `, after: ${JSON.stringify(after)}` : "";
  return `query {
    search(query: "${search}", type: ISSUE, first: 100${afterArg}) {
      edges {
        node {
          ... on PullRequest {
            id
            title
            url
            repository { nameWithOwner }
            state
            createdAt
            mergedAt
            closedAt
          }
        }
      }
      pageInfo { hasNextPage endCursor }
    }
  }`;
}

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
    // storage quota exceeded or private browsing — fail silently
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
          body: JSON.stringify({ query: buildQuery(SEARCH_QUERIES[type], after) }),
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
    fetchPRs("open");
    fetchPRs("closed");
  }, [fetchPRs]);

  const currentPRs = prsByType[activeTab];
  
  const groupedRepos = useMemo(() => {
    const grouped = currentPRs.reduce((acc, pr) => {
      const repo = pr.repository.nameWithOwner;
      if (!acc[repo]) acc[repo] = [];
      acc[repo].push(pr);
      return acc;
    }, {} as Record<string, PR[]>);
    return Object.entries(grouped);
  }, [currentPRs]);

  const isLoaded = loadedTypes.has(activeTab);
  const visibleRepos = expanded ? groupedRepos : groupedRepos.slice(0, INITIAL_COUNT);
  const hasMore = groupedRepos.length > INITIAL_COUNT;

  const tabs: FilterType[] = ["merged", "open", "closed"];

  return (
    <section className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between mb-5 gap-3">
        <p className="text-xs text-muted-foreground">
          <span className="text-terminal">$</span> cat contributions.md
        </p>
        <div className="flex items-center gap-3 sm:gap-2">
          {tabs.map((tab, i) => (
            <>
              {i > 0 && <span key={`sep-${tab}`} className="text-border text-xs">/</span>}
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setExpanded(false); }}
                className={`text-[11px] transition-colors duration-150 cursor-pointer ${
                  activeTab === tab
                    ? "text-terminal"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab}
                {/* 
                {loadedTypes.has(tab) && prsByType[tab].length > 0 && (
                  <span className="ml-1 text-terminal-dim">{prsByType[tab].length}</span>
                )}
                */}
              </button>
            </>
          ))}
        </div>
      </div>

      {!isLoaded && currentPRs.length === 0 ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 rounded-full bg-border animate-pulse" />
                <div className="h-4 bg-border/60 rounded animate-pulse w-40" />
              </div>
              <div className="relative ml-2 pl-4 border-l border-border/50 space-y-4 pb-2">
                <div className="flex flex-col gap-2">
                  <div className="h-3.5 bg-border/60 rounded animate-pulse w-3/4" />
                  <div className="h-3 bg-border/40 rounded animate-pulse w-1/4" />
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
              className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-terminal transition-colors duration-150 cursor-pointer mx-auto"
            >
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
              {expanded ? "show less" : `${groupedRepos.length - INITIAL_COUNT} more repos`}
            </button>
          )}
        </>
      ) : (
        <p className="text-xs text-muted-foreground py-4 text-center">
          no pull requests found
        </p>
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
        className="flex items-center gap-2 w-full text-left group cursor-pointer py-1.5"
      >
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "" : "-rotate-90"
          }`}
        />
        <Github className="w-4 h-4 text-muted-foreground group-hover:text-terminal transition-colors flex-shrink-0" />
        <span className="text-sm font-medium text-foreground group-hover:text-terminal transition-colors truncate">
          {repoName}
        </span>
        <span className="text-[10px] font-mono text-terminal-dim ml-auto">
          {prs.length}
        </span>
      </button>

      {isOpen && (
        <div className="relative ml-6 sm:ml-[34px] mt-2">
          {prs.map((pr, i) => {
            const isLast = i === prs.length - 1;
            return (
              <div key={pr.id} className="relative flex gap-2 sm:gap-3 pb-2">
                {/* vertical tree line */}
                {!isLast && (
                  <div 
                    className="absolute left-[4px] sm:left-[5px] top-3 -bottom-[16px] w-px bg-terminal-dim/30"
                  />
                )}
                {/* node dot */}
                <div 
                  className={`relative z-10 mt-[8px] sm:mt-[10px] w-[9px] h-[9px] sm:w-[11px] sm:h-[11px] rounded-full flex-shrink-0 border-[2px] border-background ${STATE_COLORS[pr.state]}`}
                />
                
                {/* content card */}
                <a
                  href={pr.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-0 group/pr flex items-center gap-2 py-1 sm:py-1.5 sm:px-1.5"
                >
                  <span className="text-xs sm:text-sm text-foreground group-hover/pr:text-terminal transition-colors duration-150 truncate">
                    {pr.title}
                  </span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover/pr:opacity-100 transition-opacity duration-150 flex-shrink-0" />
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
