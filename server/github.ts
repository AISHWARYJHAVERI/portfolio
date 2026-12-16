import { execFileSync } from "node:child_process";
import { db, save } from "./store";
import { pruneResolved, reportIssue, resolveIssue, resolveStale } from "./issues";
import { stackFromDeps } from "../src/shared/stack";
import { profile } from "../src/content/profile";
import { overrides } from "../src/content/projects";

const API = "https://api.github.com";

class GitHubError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly rateLimited = false,
  ) {
    super(message);
  }
}

/** GITHUB_TOKEN from the environment, otherwise the token of the signed-in GitHub CLI. */
function resolveToken(): string | null {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    return execFileSync("gh", ["auth", "token"], { encoding: "utf8", timeout: 10_000 }).trim() || null;
  } catch {
    return null;
  }
}

function client(token: string | null) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "portfolio-sync",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  async function request(pathOrUrl: string, init?: RequestInit): Promise<Response> {
    const url = pathOrUrl.startsWith("http") ? pathOrUrl : `${API}${pathOrUrl}`;
    // Retry dropped connections and GitHub 5xx responses: 3 attempts, 0.5s then 1.5s apart.
    let res: Response;
    for (let attempt = 0; ; attempt++) {
      try {
        res = await fetch(url, { ...init, headers: { ...headers, ...init?.headers }, signal: AbortSignal.timeout(20_000) });
        if (res.status < 500 || attempt === 2) break;
      } catch (err) {
        if (attempt === 2) throw new GitHubError(`Network error reaching GitHub: ${(err as Error).message}`, 0);
      }
      await new Promise((r) => setTimeout(r, 500 * 3 ** attempt));
    }
    if (res.status === 403 || res.status === 429) {
      if (res.headers.get("x-ratelimit-remaining") === "0" || res.status === 429) {
        throw new GitHubError("GitHub rate limit reached", res.status, true);
      }
    }
    return res;
  }

  return {
    async json<T>(path: string): Promise<T | null> {
      const res = await request(path);
      if (res.status === 404 || res.status === 409) return null; // missing or empty repo
      if (!res.ok) throw new GitHubError(`${path} returned ${res.status}`, res.status);
      return (await res.json()) as T;
    },
    async raw(path: string): Promise<string | null> {
      const res = await request(path, { headers: { Accept: "application/vnd.github.raw+json" } });
      if (!res.ok) return null;
      return res.text();
    },
    /** Total commits on the default branch, read from the pagination header. */
    async commitCount(repo: string): Promise<number> {
      const res = await request(`/repos/${profile.githubUser}/${repo}/commits?per_page=1`);
      if (!res.ok) return 0;
      const link = res.headers.get("link");
      const m = link?.match(/[?&]page=(\d+)>;\s*rel="last"/);
      if (m) return Number(m[1]);
      const body = (await res.json()) as unknown[];
      return body.length;
    },
    async graphql<T>(query: string, variables: Record<string, unknown>): Promise<T> {
      const res = await request("/graphql", { method: "POST", body: JSON.stringify({ query, variables }) });
      if (!res.ok) throw new GitHubError(`GraphQL returned ${res.status}`, res.status);
      const body = (await res.json()) as { data?: T; errors?: { message: string }[] };
      if (body.errors?.length) throw new GitHubError(body.errors[0].message, 200);
      return body.data as T;
    },
  };
}

type RepoApi = {
  name: string;
  description: string | null;
  homepage: string | null;
  html_url: string;
  private: boolean;
  fork: boolean;
  archived: boolean;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  size: number;
  default_branch: string;
  topics?: string[];
  created_at: string;
  pushed_at: string;
  owner: { login: string };
};

type CommitApi = { sha: string; html_url: string; commit: { message: string; author: { date: string } | null } };

type PackageJson = { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };

/** package.json locations worth checking: root plus common backend/sub-app folders. */
const PACKAGE_PATHS = ["package.json", "server/package.json", "backend/package.json", "client/package.json", "frontend/package.json", "functions/package.json"];

async function detectStack(gh: ReturnType<typeof client>, repo: string): Promise<string[]> {
  const deps: string[] = [];
  const results = await Promise.all(
    PACKAGE_PATHS.map((p) => gh.raw(`/repos/${profile.githubUser}/${repo}/contents/${p}`)),
  );
  for (const text of results) {
    if (!text) continue;
    try {
      const pkg = JSON.parse(text) as PackageJson;
      deps.push(...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {}));
    } catch {
      /* not JSON; skip */
    }
  }
  return stackFromDeps(deps);
}

export type SyncResult = { ok: boolean; repos: number; errors: number; message: string };

let running: Promise<SyncResult> | null = null;

/** Sync all repos for the configured user. Concurrent calls share one run. */
export function syncGitHub(): Promise<SyncResult> {
  running ??= runSync().finally(() => {
    running = null;
  });
  return running;
}

async function runSync(): Promise<SyncResult> {
  const token = resolveToken();
  const user = profile.githubUser;
  const gh = client(token);
  const open = new Set<string>();
  let errors = 0;

  if (!token) {
    reportIssue({
      key: "github:auth",
      category: "github-auth",
      priority: "high",
      title: "No GitHub token, so private projects and higher rate limits are unavailable",
      detail: "Neither GITHUB_TOKEN nor a signed-in GitHub CLI was found. Syncing public data only (60 requests/hour).",
      fix: "Run `gh auth login` in a terminal, or add GITHUB_TOKEN=... to .env.local, then press Sync now.",
    });
    open.add("github:auth");
  }

  let repos: RepoApi[];
  try {
    // /user/repos includes private repos when the token belongs to this user.
    const own = token ? await gh.json<RepoApi[]>("/user/repos?per_page=100&affiliation=owner&sort=pushed") : null;
    repos = own?.filter((r) => r.owner.login.toLowerCase() === user.toLowerCase()) ??
      (await gh.json<RepoApi[]>(`/users/${user}/repos?per_page=100&sort=pushed`)) ??
      [];
  } catch (err) {
    const e = err as GitHubError;
    const key = e.rateLimited ? "github:ratelimit" : "github:list";
    reportIssue(
      e.rateLimited
        ? {
            key,
            category: "rate-limit",
            priority: "medium",
            title: "GitHub rate limit reached; showing the last synced data",
            fix: "Wait for the limit to reset (up to an hour), or sign in with `gh auth login` for a 5,000/hour limit.",
          }
        : {
            key,
            category: "github-api",
            priority: "high",
            title: "Could not list repositories from GitHub",
            detail: e.message,
            fix: "Check your internet connection and that the username in src/content/profile.ts is right, then press Sync now.",
          },
    );
    save();
    return { ok: false, repos: 0, errors: 1, message: e.message };
  }
  resolveIssue("github:list");
  resolveIssue("github:ratelimit");
  if (token) resolveIssue("github:auth");

  const now = new Date().toISOString();
  let synced = 0;

  // Process repos a few at a time to stay well inside GitHub's secondary rate limits.
  const queue = [...repos];
  const workers = Array.from({ length: 4 }, async () => {
    for (let r = queue.shift(); r; r = queue.shift()) {
      try {
        await syncRepo(gh, r, now, open);
        synced++;
      } catch (err) {
        errors++;
        const key = `repo:${r.name}:sync`;
        open.add(key);
        reportIssue({
          key,
          category: (err as GitHubError).rateLimited ? "rate-limit" : "github-api",
          priority: "medium",
          title: `${r.name} could not be refreshed`,
          detail: (err as Error).message,
          fix: "The last synced copy is still shown. Press Sync now to retry; if it keeps failing, check the repo still exists.",
        });
      }
    }
  });
  await Promise.all(workers);

  // Repos deleted on GitHub disappear from the portfolio.
  const names = new Set(repos.map((r) => r.name));
  const d = db();
  for (const name of Object.keys(d.repos)) if (!names.has(name)) delete d.repos[name];
  for (const name of Object.keys(d.checks)) if (!names.has(name)) delete d.checks[name];

  try {
    if (token) await syncContributions(gh);
  } catch (err) {
    errors++;
    open.add("github:contributions");
    reportIssue({
      key: "github:contributions",
      category: "github-api",
      priority: "low",
      title: "Contribution graph could not be refreshed",
      detail: (err as Error).message,
      fix: "Safe to ignore; the previous graph stays visible. It retries on the next sync.",
    });
  }
  if (!open.has("github:contributions")) resolveIssue("github:contributions");

  resolveStale("repo:", open);
  pruneResolved();
  db().meta.githubSyncedAt = now;
  save();
  return { ok: errors === 0, repos: synced, errors, message: `Synced ${synced} repositories${errors ? `, ${errors} failed` : ""}` };
}

async function syncRepo(gh: ReturnType<typeof client>, r: RepoApi, now: string, open: Set<string>) {
  const base = `/repos/${profile.githubUser}/${r.name}`;
  const [languages, commitCount, commits] = await Promise.all([
    gh.json<Record<string, number>>(`${base}/languages`),
    gh.commitCount(r.name),
    gh.json<CommitApi[]>(`${base}/commits?per_page=12`),
  ]);
  // Private repos: only public-safe metadata. No README, no commit messages, no file contents.
  const [readme, stack] = r.private
    ? [null, [] as string[]]
    : await Promise.all([gh.raw(`${base}/readme`), detectStack(gh, r.name)]);

  const lastCommitAt = commits?.[0]?.commit.author?.date ?? r.pushed_at;

  db().repos[r.name] = {
    name: r.name,
    description: r.description,
    homepage: r.homepage || null,
    htmlUrl: r.html_url,
    isPrivate: r.private,
    isFork: r.fork,
    isArchived: r.archived,
    language: r.language,
    stars: r.stargazers_count,
    forks: r.forks_count,
    openIssues: r.open_issues_count,
    sizeKb: r.size,
    defaultBranch: r.default_branch,
    topics: r.topics ?? [],
    languages: languages ?? {},
    stack,
    readme,
    commitCount,
    lastCommitAt,
    createdAt: r.created_at,
    pushedAt: r.pushed_at,
    syncedAt: now,
    commits: r.private
      ? []
      : (commits ?? []).map((c) => ({
          sha: c.sha,
          message: c.commit.message.split("\n")[0].slice(0, 200),
          date: c.commit.author?.date ?? now,
          url: c.html_url,
        })),
  };

  if (!r.private && !readme && !overrides[r.name]?.hidden) {
    const key = `repo:${r.name}:readme`;
    open.add(key);
    reportIssue({
      key,
      category: "content",
      priority: "low",
      title: `${r.name} has no README`,
      fix: "Safe to ignore. Add a README.md to the repo to give its project page a full write-up.",
    });
  }
}

async function syncContributions(gh: ReturnType<typeof client>) {
  type Data = {
    user: {
      contributionsCollection: {
        contributionCalendar: { weeks: { contributionDays: { date: string; contributionCount: number }[] }[] };
      };
    };
  };
  const data = await gh.graphql<Data>(
    `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
       weeks { contributionDays { date contributionCount } } } } } }`,
    { login: profile.githubUser },
  );
  const days = data.user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  db().contributions = days.map((d) => ({ date: d.date, count: d.contributionCount }));
}
