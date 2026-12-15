import { db } from "./db";

/**
 * Every problem the sync or the uptime monitor finds is stored as an issue with
 * a category, a priority, and concrete guidance on how to fix it (or when it is
 * safe to ignore). An issue resolves itself when the next run no longer sees it.
 */
export type IssueCategory = "github-auth" | "github-api" | "rate-limit" | "site-down" | "site-slow" | "content" | "database";
export type IssuePriority = "high" | "medium" | "low";

export type Issue = {
  id: number;
  key: string;
  category: IssueCategory;
  priority: IssuePriority;
  title: string;
  detail: string | null;
  fix: string;
  first_seen: string;
  last_seen: string;
  resolved_at: string | null;
  ignored: number;
};

export const CATEGORY_LABEL: Record<IssueCategory, string> = {
  "github-auth": "GitHub sign-in",
  "github-api": "GitHub API",
  "rate-limit": "Rate limit",
  "site-down": "Site offline",
  "site-slow": "Slow response",
  content: "Missing content",
  database: "Database",
};

/** What to do about each priority, shown next to the issue. */
export const PRIORITY_GUIDANCE: Record<IssuePriority, string> = {
  high: "Fix now. Visitors see broken or stale information until this is resolved.",
  medium: "Fix soon. The portfolio still works, but some data is out of date.",
  low: "Safe to ignore. Fix it when you next work on that project.",
};

const PRIORITY_RANK: Record<IssuePriority, number> = { high: 0, medium: 1, low: 2 };

type Report = {
  key: string;
  category: IssueCategory;
  priority: IssuePriority;
  title: string;
  detail?: string;
  fix: string;
};

export function reportIssue(r: Report): void {
  const now = new Date().toISOString();
  db()
    .prepare(
      `INSERT INTO issues (key, category, priority, title, detail, fix, first_seen, last_seen)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         category = excluded.category, priority = excluded.priority, title = excluded.title,
         detail = excluded.detail, fix = excluded.fix, last_seen = excluded.last_seen,
         first_seen = CASE WHEN issues.resolved_at IS NOT NULL THEN excluded.first_seen ELSE issues.first_seen END,
         resolved_at = NULL`,
    )
    .run(r.key, r.category, r.priority, r.title, r.detail ?? null, r.fix, now, now);
}

/** Mark an issue resolved because the condition that caused it is gone. */
export function resolveIssue(key: string): void {
  db()
    .prepare("UPDATE issues SET resolved_at = ? WHERE key = ? AND resolved_at IS NULL")
    .run(new Date().toISOString(), key);
}

/** Resolve every open issue with this key prefix that was not reported in the current run. */
export function resolveStale(prefix: string, stillOpen: Set<string>): void {
  const rows = db()
    .prepare("SELECT key FROM issues WHERE key LIKE ? AND resolved_at IS NULL")
    .all(`${prefix}%`) as { key: string }[];
  for (const { key } of rows) if (!stillOpen.has(key)) resolveIssue(key);
}

export function setIgnored(id: number, ignored: boolean): boolean {
  const res = db().prepare("UPDATE issues SET ignored = ? WHERE id = ?").run(ignored ? 1 : 0, id);
  return Number(res.changes) > 0;
}

export function listIssues(opts: { includeResolved?: boolean } = {}): Issue[] {
  const rows = db()
    .prepare(
      `SELECT * FROM issues ${opts.includeResolved ? "" : "WHERE resolved_at IS NULL"} ORDER BY last_seen DESC LIMIT 200`,
    )
    .all() as Issue[];
  return rows.sort(
    (a, b) =>
      Number(Boolean(a.resolved_at)) - Number(Boolean(b.resolved_at)) ||
      a.ignored - b.ignored ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
  );
}

export function issueCounts(): Record<IssuePriority, number> {
  const rows = db()
    .prepare("SELECT priority, COUNT(*) AS n FROM issues WHERE resolved_at IS NULL AND ignored = 0 GROUP BY priority")
    .all() as { priority: IssuePriority; n: number }[];
  const out: Record<IssuePriority, number> = { high: 0, medium: 0, low: 0 };
  for (const r of rows) out[r.priority] = Number(r.n);
  return out;
}
