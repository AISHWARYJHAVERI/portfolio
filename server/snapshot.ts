import { DEFAULT_CATEGORY, overrides } from "../src/content/projects";
import { mergeStack } from "../src/shared/stack";
import type { Project, SiteStatus, Snapshot } from "../src/shared/types";
import { sortIssues } from "./issues";
import { db, type RepoRecord } from "./store";

/** Site checks shown per project: about half a day at one check every 10 minutes. */
const HISTORY_POINTS = 72;
const COMMITS_PER_PROJECT = 10;
const RESOLVED_SHOWN = 8;

const isLiveUrl = (u: string | null | undefined): u is string =>
  !!u && /^https?:\/\//.test(u) && !/github\.com|drive\.google\.com|docs\.google\.com/.test(u);

export const slugify = (name: string) =>
  name.replace(/^-+/, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

const visible = (r: RepoRecord) => !overrides[r.name]?.hidden && !r.isFork;

function liveUrlFor(r: RepoRecord): string | null {
  const o = overrides[r.name];
  return o?.liveUrl !== undefined ? o.liveUrl : isLiveUrl(r.homepage) ? r.homepage : null;
}

/** Sites the site check requests. */
export function liveTargets(): { repo: string; url: string }[] {
  return Object.values(db().repos)
    .filter(visible)
    .flatMap((r) => {
      const url = liveUrlFor(r);
      return url ? [{ repo: r.name, url }] : [];
    });
}

function statusFor(repo: string): SiteStatus {
  const checks = db().checks[repo] ?? [];
  const latest = checks.at(-1);
  return {
    state: latest ? (latest.ok ? "up" : "down") : "unknown",
    latencyMs: latest?.ms ?? null,
    checkedAt: latest?.at ?? null,
    uptime: checks.length ? checks.filter((c) => c.ok).length / checks.length : null,
    checks: checks.length,
    error: latest?.error ?? null,
    source: "server",
  };
}

function toProject(r: RepoRecord): Project {
  const o = overrides[r.name];
  const total = Object.values(r.languages).reduce((a, b) => a + b, 0);
  const liveUrl = liveUrlFor(r);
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
    // Private repos: no code link, no README, no commit messages.
    repoUrl: r.isPrivate ? null : r.htmlUrl,
    isPrivate: r.isPrivate,
    language: r.language,
    languages: Object.entries(r.languages)
      .sort((a, b) => b[1] - a[1])
      .map(([name, bytes]) => ({ name, bytes, share: total ? bytes / total : 0 })),
    stack: mergeStack(r.stack, o?.extraStack),
    topics: r.topics,
    stars: r.stars,
    forks: r.forks,
    commitCount: r.commitCount,
    lastCommitAt: r.lastCommitAt,
    createdAt: r.createdAt,
    readme: r.isPrivate ? null : r.readme,
    commits: r.isPrivate ? [] : r.commits.slice(0, COMMITS_PER_PROJECT),
    status: liveUrl
      ? statusFor(r.name)
      : { state: "unknown", latencyMs: null, checkedAt: null, uptime: null, checks: 0, error: null, source: "server" },
    history: liveUrl ? (db().checks[r.name] ?? []).slice(-HISTORY_POINTS).map((c) => ({ at: c.at, ms: c.ms, ok: c.ok })) : [],
  };
}

/** Everything the React app shows, built from the database. Written to data.json. */
export function buildSnapshot(): Snapshot {
  const d = db();
  const projects = Object.values(d.repos)
    .filter(visible)
    .map(toProject)
    .sort(
      (a, b) =>
        (a.featured ?? 999) - (b.featured ?? 999) || (b.lastCommitAt ?? "").localeCompare(a.lastCommitAt ?? ""),
    );
  // Skip old site alerts for projects that no longer show a live link: their text contains the address.
  const linked = new Set(liveTargets().map((t) => t.repo));
  const sorted = sortIssues(d.issues).filter((i) => !i.key.startsWith("site:") || linked.has(i.key.split(":")[1]));
  return {
    generatedAt: new Date().toISOString(),
    githubSyncedAt: d.meta.githubSyncedAt,
    sitesCheckedAt: d.meta.sitesCheckedAt,
    projects,
    contributions: d.contributions,
    issues: [...sorted.filter((i) => !i.resolvedAt), ...sorted.filter((i) => i.resolvedAt).slice(0, RESOLVED_SHOWN)],
  };
}
