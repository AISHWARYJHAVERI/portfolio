import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

/**
 * Local SQLite database (Node's built-in `node:sqlite`, no native build step).
 * The file lives at ./data/portfolio.db and is created on first use.
 */
const DB_PATH = process.env.PORTFOLIO_DB_PATH ?? path.join(process.cwd(), "data", "portfolio.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS repos (
  name            TEXT PRIMARY KEY,
  description     TEXT,
  homepage        TEXT,
  html_url        TEXT NOT NULL,
  is_private      INTEGER NOT NULL DEFAULT 0,
  is_fork         INTEGER NOT NULL DEFAULT 0,
  is_archived     INTEGER NOT NULL DEFAULT 0,
  primary_language TEXT,
  stars           INTEGER NOT NULL DEFAULT 0,
  forks           INTEGER NOT NULL DEFAULT 0,
  open_issues     INTEGER NOT NULL DEFAULT 0,
  size_kb         INTEGER NOT NULL DEFAULT 0,
  default_branch  TEXT,
  topics          TEXT NOT NULL DEFAULT '[]',
  languages       TEXT NOT NULL DEFAULT '{}',
  stack           TEXT NOT NULL DEFAULT '[]',
  readme          TEXT,
  commit_count    INTEGER NOT NULL DEFAULT 0,
  last_commit_at  TEXT,
  created_at      TEXT,
  pushed_at       TEXT,
  synced_at       TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS commits (
  repo    TEXT NOT NULL,
  sha     TEXT NOT NULL,
  message TEXT NOT NULL,
  date    TEXT NOT NULL,
  url     TEXT,
  PRIMARY KEY (repo, sha)
);
CREATE INDEX IF NOT EXISTS commits_repo_date ON commits(repo, date DESC);

CREATE TABLE IF NOT EXISTS site_checks (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  repo       TEXT NOT NULL,
  url        TEXT NOT NULL,
  ok         INTEGER NOT NULL,
  status     INTEGER,
  latency_ms INTEGER,
  error      TEXT,
  checked_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS site_checks_repo_time ON site_checks(repo, checked_at DESC);

CREATE TABLE IF NOT EXISTS contributions (
  date  TEXT PRIMARY KEY,
  count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS issues (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  key         TEXT NOT NULL UNIQUE,
  category    TEXT NOT NULL,
  priority    TEXT NOT NULL CHECK (priority IN ('high','medium','low')),
  title       TEXT NOT NULL,
  detail      TEXT,
  fix         TEXT NOT NULL,
  first_seen  TEXT NOT NULL,
  last_seen   TEXT NOT NULL,
  resolved_at TEXT,
  ignored     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;

declare global {
  var __portfolioDb: DatabaseSync | undefined;
}

export function db(): DatabaseSync {
  if (!globalThis.__portfolioDb) {
    mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const conn = new DatabaseSync(DB_PATH);
    conn.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON;");
    conn.exec(SCHEMA);
    globalThis.__portfolioDb = conn;
  }
  return globalThis.__portfolioDb;
}

export function getMeta(key: string): string | null {
  const row = db().prepare("SELECT value FROM meta WHERE key = ?").get(key) as { value: string } | undefined;
  return row?.value ?? null;
}

export function setMeta(key: string, value: string): void {
  db()
    .prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .run(key, value);
}

/** Run a function inside a transaction; rolls back if it throws. */
export function tx<T>(fn: () => T): T {
  const conn = db();
  conn.exec("BEGIN");
  try {
    const out = fn();
    conn.exec("COMMIT");
    return out;
  } catch (err) {
    conn.exec("ROLLBACK");
    throw err;
  }
}
