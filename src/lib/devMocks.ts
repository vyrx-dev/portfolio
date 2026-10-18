export type GithubFilter = "merged" | "open" | "closed";

interface MockPullRequest {
  node: {
    id: number;
    title: string;
    url: string;
    repository: { nameWithOwner: string };
    state: string;
    createdAt: string;
    mergedAt?: string;
    closedAt?: string;
  };
}

export const codingStatusMock = {
  is_live: true,
  total_today: "7 hrs 42 mins",
  today_projects: [
    { name: "portfolio", text: "3 hrs 15 mins", percent: 42 },
    { name: "toofan", text: "2 hrs 05 mins", percent: 27 },
    { name: "dotfiles", text: "1 hr 20 mins", percent: 17 },
    { name: "nvim-config", text: "48 mins", percent: 10 },
    { name: "scripts", text: "14 mins", percent: 4 },
  ],
  week_total: "99 hrs 99 mins",
  week_languages: [
    { name: "BrainFuck", percent: 50, text: "49 hrs" },
    { name: "COBOL", percent: 30, text: "30 hrs" },
    { name: "Assembly", percent: 20, text: "20 hrs" },
  ],
  week_additions: 9999,
  week_deletions: 1111,
  ai_additions: 8888,
  ai_deletions: 2222,
};

const MOCK_PULL_REQUESTS: Record<GithubFilter, MockPullRequest[]> = {
  merged: [
    {
      node: {
        id: 1,
        title: "add kitty terminal configs for all themes",
        url: "https://github.com/basecamp/omarchy/pull/42",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-01T00:00:00Z",
        mergedAt: "2025-06-02T00:00:00Z",
      },
    },
    {
      node: {
        id: 101,
        title: "fix theme switching lag on macOS",
        url: "https://github.com/basecamp/omarchy/pull/45",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-05T00:00:00Z",
        mergedAt: "2025-06-06T00:00:00Z",
      },
    },
    {
      node: {
        id: 102,
        title: "refactor color palette parsing logic",
        url: "https://github.com/basecamp/omarchy/pull/46",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-07T00:00:00Z",
        mergedAt: "2025-06-08T00:00:00Z",
      },
    },
    {
      node: {
        id: 103,
        title: "add support for ghostty terminal",
        url: "https://github.com/basecamp/omarchy/pull/47",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-09T00:00:00Z",
        mergedAt: "2025-06-10T00:00:00Z",
      },
    },
    {
      node: {
        id: 104,
        title: "fix contrast issues on dark variant",
        url: "https://github.com/basecamp/omarchy/pull/48",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-11T00:00:00Z",
        mergedAt: "2025-06-12T00:00:00Z",
      },
    },
    {
      node: {
        id: 105,
        title: "update documentation for v2.0 release",
        url: "https://github.com/basecamp/omarchy/pull/50",
        repository: { nameWithOwner: "basecamp/omarchy" },
        state: "MERGED",
        createdAt: "2025-06-15T00:00:00Z",
        mergedAt: "2025-06-16T00:00:00Z",
      },
    },
    {
      node: {
        id: 2,
        title: "fix duplicate directory creation bug",
        url: "https://github.com/ViscousPot/GitSync/pull/15",
        repository: { nameWithOwner: "ViscousPot/GitSync" },
        state: "MERGED",
        createdAt: "2025-05-01T00:00:00Z",
        mergedAt: "2025-05-03T00:00:00Z",
      },
    },
    {
      node: {
        id: 3,
        title: "add gruvbox-material dark preset",
        url: "https://github.com/bjarneo/aether/pull/8",
        repository: { nameWithOwner: "bjarneo/aether" },
        state: "MERGED",
        createdAt: "2025-04-01T00:00:00Z",
        mergedAt: "2025-04-02T00:00:00Z",
      },
    },
    {
      node: {
        id: 4,
        title: "add kitty terminal template support",
        url: "https://github.com/bjarneo/tema/pull/5",
        repository: { nameWithOwner: "bjarneo/tema" },
        state: "MERGED",
        createdAt: "2025-03-01T00:00:00Z",
        mergedAt: "2025-03-02T00:00:00Z",
      },
    },
    {
      node: {
        id: 5,
        title: "polish dark mode UI and responsive layouts",
        url: "https://github.com/AHS-Mobile-Labs/openpdf_tools/pull/10",
        repository: { nameWithOwner: "AHS-Mobile-Labs/openpdf_tools" },
        state: "MERGED",
        createdAt: "2025-02-01T00:00:00Z",
        mergedAt: "2025-02-03T00:00:00Z",
      },
    },
  ],
  open: [
    {
      node: {
        id: 3,
        title: "add gruvbox-material dark preset",
        url: "https://github.com/bjarneo/aether/pull/8",
        repository: { nameWithOwner: "bjarneo/aether" },
        state: "OPEN",
        createdAt: "2025-09-01T00:00:00Z",
      },
    },
  ],
  closed: [
    {
      node: {
        id: 4,
        title: "add kitty terminal template support (abandoned)",
        url: "https://github.com/bjarneo/tema/pull/5",
        repository: { nameWithOwner: "bjarneo/tema" },
        state: "CLOSED",
        createdAt: "2025-03-01T00:00:00Z",
        closedAt: "2025-03-02T00:00:00Z",
      },
    },
    {
      node: {
        id: 5,
        title: "wip: polish dark mode UI",
        url: "https://github.com/AHS-Mobile-Labs/openpdf_tools/pull/10",
        repository: { nameWithOwner: "AHS-Mobile-Labs/openpdf_tools" },
        state: "CLOSED",
        createdAt: "2025-02-01T00:00:00Z",
        closedAt: "2025-02-03T00:00:00Z",
      },
    },
  ],
};

export const githubMock = (filter: GithubFilter) => ({
  data: {
    search: {
      edges: MOCK_PULL_REQUESTS[filter],
      pageInfo: { hasNextPage: false, endCursor: null },
    },
  },
});
