/**
 * Shapes shared by the Node side (server/, scripts/) and the React app (src/).
 * The Node side writes a Snapshot to data.json; the React app only reads it.
 */
import type { Category } from "../content/projects";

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
  firstSeen: string;
  lastSeen: string;
  resolvedAt: string | null;
  ignored: boolean;
  /** Set on issues the visitor's browser found itself; they are never stored. */
  fromBrowser?: boolean;
};

export type SiteStatus = {
  state: "up" | "down" | "unknown";
  latencyMs: number | null;
  checkedAt: string | null;
  /** 0..1 over the stored history. */
  uptime: number | null;
  checks: number;
  error: string | null;
  /** Who made the latest check: the sync (Node) or the visitor's browser. */
  source: "server" | "browser";
};

export type Commit = { sha: string; message: string; date: string; url: string | null };
export type LatencyPoint = { at: string; ms: number | null; ok: boolean };

export type Project = {
  slug: string;
  repo: string;
  title: string;
  tagline: string;
  description: string | null;
  category: Category;
  featured: number | null;
  highlights: string[];
  liveUrl: string | null;
  /** null for private repos. */
  repoUrl: string | null;
  isPrivate: boolean;
  language: string | null;
  languages: { name: string; bytes: number; share: number }[];
  stack: string[];
  topics: string[];
  stars: number;
  forks: number;
  commitCount: number;
  lastCommitAt: string | null;
  createdAt: string | null;
  readme: string | null;
  /** Latest public commits, newest first. Always empty for private repos. */
  commits: Commit[];
  status: SiteStatus;
  /** Site checks, oldest first. */
  history: LatencyPoint[];
};

export type Snapshot = {
  generatedAt: string;
  githubSyncedAt: string | null;
  sitesCheckedAt: string | null;
  projects: Project[];
  contributions: { date: string; count: number }[];
  /** Open issues first, then the most recently resolved. */
  issues: Issue[];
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

export const PRIORITY_RANK: Record<IssuePriority, number> = { high: 0, medium: 1, low: 2 };
