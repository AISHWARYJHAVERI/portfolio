import { db, getMeta } from "./db";
import { mergeStack } from "./stack";
import { DEFAULT_CATEGORY, overrides, type Category } from "../content/projects";

type RepoRow = {
  name: string;
  description: string | null;
  homepage: string | null;
  html_url: string;
  is_private: number;
  is_fork: number;
  is_archived: number;
  primary_language: string | null;
  stars: number;
  forks: number;
  open_issues: number;
  size_kb: number;
  topics: string;
  languages: string;
  stack: string;
  readme: string | null;
  commit_count: number;
  last_commit_at: string | null;
  created_at: string | null;
  pushed_at: string | null;
  synced_at: string;
};

export type SiteStatus = {
  state: "up" | "down" | "unknown";
  latencyMs: number | null;
  checkedAt: string | null;
  uptime: number | null; // 0..1 over the retained window
  checks: number;
  error: string | null;
};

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
  repoUrl: string | null; // null for private repos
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
  status: SiteStatus;
};

const isLiveUrl = (u: string | null | undefined): u is string =>
  !!u && /^https?:\/\//.test(u) && !/github\.com|drive\.google\.com|docs\.google\.com/.test(u);

export const slugify = (name: string) =>
  name.replace(/^-+/, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

function statusFor(repo: string): SiteStatus {
  const latest = db()
    .prepare("SELECT ok, latency_ms, checked_at, error FROM site_checks WHERE repo = ? ORDER BY checked_at DESC LIMIT 1")
    .get(repo) as { ok: number; latency_ms: number | null; checked_at: string; error: string | null } | undefined;
  const agg = db()
    .prepare("SELECT COUNT(*) AS n, SUM(ok) AS up FROM site_checks WHERE repo = ?")
    .get(repo) as { n: number; up: number | null };
  const n = Number(agg.n);
  return {
    state: latest ? (latest.ok ? "up" : "down") : "unknown",
    latencyMs: latest?.latency_ms ?? null,
    checkedAt: latest?.checked_at ?? null,
    uptime: n ? Number(agg.up ?? 0) / n : null,
    checks: n,
    error: latest?.error ?? null,
  };
}

function toProject(r: RepoRow): Project {
  const o = overrides[r.name];
  const langs = JSON.parse(r.languages) as Record<string, number>;
  const total = Object.values(langs).reduce((a, b) => a + b, 0);
  const liveUrl = o?.liveUrl !== undefined ? o.liveUrl : isLiveUrl(r.homepage) ? r.homepage : null;
  return {
    slug: slugify(r.name),
    repo: r.name,
    title: o?.title ?? r.name.replace(/[-_]+/g, " ").trim(),
    tagline: o?.tagline ?? r.description ?? "",
    description: r.description,
    category: o?.category ?? DEFAULT_CATEGORY,
    featured: o?.featured ?? null,
    highlights: o?.highlights ?? [],
    liveUrl,
    repoUrl: r.is_private ? null : r.html_url,
    isPrivate: Boolean(r.is_private),
    language: r.primary_language,
    languages: Object.entries(langs)
      .sort((a, b) => b[1] - a[1])
      .map(([name, bytes]) => ({ name, bytes, share: total ? bytes / total : 0 })),
    stack: mergeStack(JSON.parse(r.stack) as string[], o?.extraStack),
    topics: JSON.parse(r.topics) as string[],
    stars: r.stars,
    forks: r.forks,
    commitCount: r.commit_count,
    lastCommitAt: r.last_commit_at,
    createdAt: r.created_at,
    readme: r.readme,
    status: liveUrl ? statusFor(r.name) : { state: "unknown", latencyMs: null, checkedAt: null, uptime: null, checks: 0, error: null },
  };
}

const visible = (r: RepoRow) => !overrides[r.name]?.hidden && !r.is_fork;

export function allProjects(): Project[] {
  const rows = db().prepare("SELECT * FROM repos").all() as RepoRow[];
  return rows
    .filter(visible)
    .map(toProject)
    .sort(
      (a, b) =>
        (a.featured ?? 999) - (b.featured ?? 999) ||
        (b.lastCommitAt ?? "").localeCompare(a.lastCommitAt ?? ""),
    );
}

export function projectBySlug(slug: string): Project | null {
  return allProjects().find((p) => p.slug === slug) ?? null;
}

/** Sites the uptime monitor pings. */
export function liveTargets(): { repo: string; url: string }[] {
  return allProjects().flatMap((p) => (p.liveUrl ? [{ repo: p.repo, url: p.liveUrl }] : []));
}

export type Commit = { sha: string; message: string; date: string; url: string | null };
export function recentCommits(repo: string, limit = 10): Commit[] {
  return db()
    .prepare("SELECT sha, message, date, url FROM commits WHERE repo = ? ORDER BY date DESC LIMIT ?")
    .all(repo, limit) as Commit[];
}

/** Latency samples for the sparkline, oldest first. */
export function latencyHistory(repo: string, limit = 48): { at: string; ms: number | null; ok: boolean }[] {
  const rows = db()
    .prepare("SELECT checked_at AS at, latency_ms AS ms, ok FROM site_checks WHERE repo = ? ORDER BY checked_at DESC LIMIT ?")
    .all(repo, limit) as { at: string; ms: number | null; ok: number }[];
  return rows.reverse().map((r) => ({ at: r.at, ms: r.ms, ok: Boolean(r.ok) }));
}

export function contributions(): { date: string; count: number }[] {
  return db().prepare("SELECT date, count FROM contributions ORDER BY date").all() as { date: string; count: number }[];
}

/** Technologies across all visible projects, with the projects that use each. */
export function skills(projects: Project[]): { name: string; projects: { title: string; slug: string }[] }[] {
  const map = new Map<string, { title: string; slug: string }[]>();
  for (const p of projects) {
    for (const s of mergeStack(p.stack, p.languages.filter((l) => l.share > 0.05).map((l) => l.name))) {
      if (!map.has(s)) map.set(s, []);
      map.get(s)!.push({ title: p.title, slug: p.slug });
    }
  }
  return [...map.entries()]
    .map(([name, ps]) => ({ name, projects: ps }))
    .sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name));
}

export function syncTimes() {
  return { github: getMeta("github_synced_at"), sites: getMeta("sites_checked_at") };
}

/** Latest commits across all visible public projects. */
export function latestActivity(projects: Project[], limit = 8): (Commit & { project: Project })[] {
  const byRepo = new Map(projects.filter((p) => !p.isPrivate).map((p) => [p.repo, p]));
  const names = [...byRepo.keys()];
  if (!names.length) return [];
  const rows = db()
    .prepare(`SELECT repo, sha, message, date, url FROM commits WHERE repo IN (${names.map(() => "?").join(",")}) ORDER BY date DESC LIMIT ?`)
    .all(...names, limit) as (Commit & { repo: string })[];
  return rows.map((r) => ({ ...r, project: byRepo.get(r.repo)! }));
}
