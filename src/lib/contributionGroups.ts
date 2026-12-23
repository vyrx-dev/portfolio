import type { Contribution } from "./contributions";

// Both the build and the API return newest merges first. Map keeps that order.
export function contributionGroups(changes: Contribution[], limit?: number) {
  const groups = new Map<string, Contribution[]>();
  for (const change of changes) {
    const items = groups.get(change.repo);
    if (items) items.push(change);
    else groups.set(change.repo, [change]);
  }
  return Array.from(groups, ([repo, items]) => ({
    repo,
    items,
    label: `${repo}, ${items.length} merged pull request${items.length === 1 ? "" : "s"}`,
  })).slice(0, limit);
}
