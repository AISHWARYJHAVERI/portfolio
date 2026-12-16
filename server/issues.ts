import { PRIORITY_RANK, type Issue, type IssueCategory, type IssuePriority } from "../src/shared/types";
import { db, save } from "./store";

/**
 * Every problem the sync or the site checks find is stored as an issue with a
 * category, a priority and concrete guidance on how to fix it (or when it is
 * safe to ignore). An issue resolves itself when the next run no longer sees it.
 * These functions change the in-memory database; callers call save().
 */
type Report = {
  key: string;
  category: IssueCategory;
  priority: IssuePriority;
  title: string;
  detail?: string;
  fix: string;
};

const RESOLVED_KEPT = 30;

export function reportIssue(r: Report): void {
  const now = new Date().toISOString();
  const d = db();
  const existing = d.issues.find((i) => i.key === r.key);
  if (existing) {
    // A problem that comes back after being resolved starts a fresh "first seen".
    if (existing.resolvedAt) existing.firstSeen = now;
    Object.assign(existing, { ...r, detail: r.detail ?? null, lastSeen: now, resolvedAt: null });
    return;
  }
  d.issues.push({ id: d.nextIssueId++, ...r, detail: r.detail ?? null, firstSeen: now, lastSeen: now, resolvedAt: null, ignored: false });
}

/** Mark an issue resolved because the condition that caused it is gone. */
export function resolveIssue(key: string): void {
  const i = db().issues.find((x) => x.key === key && !x.resolvedAt);
  if (i) i.resolvedAt = new Date().toISOString();
}

/** Resolve every open issue with this key prefix that was not reported in the current run. */
export function resolveStale(prefix: string, stillOpen: Set<string>): void {
  for (const i of db().issues) {
    if (i.key.startsWith(prefix) && !i.resolvedAt && !stillOpen.has(i.key)) i.resolvedAt = new Date().toISOString();
  }
}

/** Drop old resolved issues so the file doesn't grow forever. */
export function pruneResolved(): void {
  const d = db();
  const resolved = d.issues.filter((i) => i.resolvedAt).sort((a, b) => b.resolvedAt!.localeCompare(a.resolvedAt!));
  const drop = new Set(resolved.slice(RESOLVED_KEPT).map((i) => i.id));
  d.issues = d.issues.filter((i) => !drop.has(i.id));
}

export function setIgnored(id: number, ignored: boolean): boolean {
  const i = db().issues.find((x) => x.id === id);
  if (!i) return false;
  i.ignored = ignored;
  save();
  return true;
}

/** Open issues first (not ignored, then by priority), then resolved ones newest first. */
export function sortIssues(list: Issue[]): Issue[] {
  return [...list].sort(
    (a, b) =>
      Number(Boolean(a.resolvedAt)) - Number(Boolean(b.resolvedAt)) ||
      (a.resolvedAt && b.resolvedAt
        ? b.resolvedAt.localeCompare(a.resolvedAt)
        : Number(a.ignored) - Number(b.ignored) ||
          PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
          b.lastSeen.localeCompare(a.lastSeen)),
  );
}
