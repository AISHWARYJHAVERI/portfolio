import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { Commit, Issue } from "../src/shared/types";

/**
 * The database: one JSON file at data/db.json. It is small (a few hundred KB),
 * so it is read whole, changed in memory and written back whole.
 * Writes go to a temp file first and are then renamed over the old one, so a
 * crash mid-write never leaves a half-written database.
 */
export const DB_PATH = process.env.PORTFOLIO_DB_PATH ?? path.join(process.cwd(), "data", "db.json");

export type RepoRecord = {
  name: string;
  description: string | null;
  homepage: string | null;
  htmlUrl: string;
  isPrivate: boolean;
  isFork: boolean;
  isArchived: boolean;
  language: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  sizeKb: number;
  defaultBranch: string | null;
  topics: string[];
  languages: Record<string, number>;
  stack: string[];
  readme: string | null;
  commitCount: number;
  lastCommitAt: string | null;
  createdAt: string | null;
  pushedAt: string | null;
  syncedAt: string;
  commits: Commit[];
};

export type SiteCheck = {
  url: string;
  ok: boolean;
  status: number | null;
  ms: number | null;
  error: string | null;
  at: string;
};

export type Db = {
  version: 1;
  meta: { githubSyncedAt: string | null; sitesCheckedAt: string | null };
  repos: Record<string, RepoRecord>;
  /** Site checks per repo, oldest first. */
  checks: Record<string, SiteCheck[]>;
  contributions: { date: string; count: number }[];
  issues: Issue[];
  nextIssueId: number;
};

const empty = (): Db => ({
  version: 1,
  meta: { githubSyncedAt: null, sitesCheckedAt: null },
  repos: {},
  checks: {},
  contributions: [],
  issues: [],
  nextIssueId: 1,
});

declare global {
  var __portfolioDb: { db: Db; mtimeMs: number } | undefined;
}

const mtime = () => (existsSync(DB_PATH) ? statSync(DB_PATH).mtimeMs : 0);

/**
 * The database, loaded once and kept in memory. If another process (for
 * example `npm run sync` while the dev server runs) rewrote the file, it is
 * read again.
 */
export function db(): Db {
  const onDisk = mtime();
  const cached = globalThis.__portfolioDb;
  if (cached && cached.mtimeMs === onDisk) return cached.db;
  const loaded = onDisk ? { ...empty(), ...(JSON.parse(readFileSync(DB_PATH, "utf8")) as Db) } : empty();
  globalThis.__portfolioDb = { db: loaded, mtimeMs: onDisk };
  return loaded;
}

export function save(): void {
  const current = db();
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(current, null, 1));
  renameSync(tmp, DB_PATH);
  globalThis.__portfolioDb = { db: current, mtimeMs: mtime() };
}

export const hasData = () => Object.keys(db().repos).length > 0;
