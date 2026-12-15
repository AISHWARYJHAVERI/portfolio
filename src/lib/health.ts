import { db, setMeta } from "./db";
import { reportIssue, resolveIssue } from "./issues";
import { liveTargets } from "./projects";

const SLOW_MS = 3000;
const TIMEOUT_MS = 12_000;
/** Keep 30 days of checks; older rows are pruned on every run. */
const RETENTION_DAYS = 30;

export type CheckResult = { repo: string; url: string; ok: boolean; status: number | null; latencyMs: number | null; error: string | null };

async function checkOne(repo: string, url: string): Promise<CheckResult> {
  const started = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
      headers: { "User-Agent": "portfolio-uptime/1.0" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const latencyMs = Math.round(performance.now() - started);
    await res.body?.cancel(); // only the status and timing matter
    return { repo, url, ok: res.status < 400, status: res.status, latencyMs, error: res.ok ? null : `HTTP ${res.status}` };
  } catch (err) {
    const e = err as Error;
    const error = e.name === "TimeoutError" ? `No response within ${TIMEOUT_MS / 1000}s` : e.message;
    return { repo, url, ok: false, status: null, latencyMs: null, error };
  }
}

let running: Promise<CheckResult[]> | null = null;

export function checkAllSites(): Promise<CheckResult[]> {
  running ??= run().finally(() => {
    running = null;
  });
  return running;
}

async function run(): Promise<CheckResult[]> {
  const targets = liveTargets();
  const results = await Promise.all(targets.map((t) => checkOne(t.repo, t.url)));
  const now = new Date().toISOString();
  const ins = db().prepare(
    "INSERT INTO site_checks (repo, url, ok, status, latency_ms, error, checked_at) VALUES (?,?,?,?,?,?,?)",
  );
  for (const r of results) {
    ins.run(r.repo, r.url, r.ok ? 1 : 0, r.status, r.latencyMs, r.error, now);
    const downKey = `site:${r.repo}:down`;
    const slowKey = `site:${r.repo}:slow`;
    if (!r.ok) {
      reportIssue({
        key: downKey,
        category: "site-down",
        priority: "high",
        title: `${r.url.replace(/^https?:\/\//, "")} is not responding`,
        detail: r.error ?? undefined,
        fix: "Open the URL to confirm. Check the hosting dashboard (Vercel, Firebase, Cloudflare) for a failed deploy or paused project, redeploy, then press Check sites.",
      });
    } else resolveIssue(downKey);

    if (r.ok && r.latencyMs !== null && r.latencyMs > SLOW_MS) {
      reportIssue({
        key: slowKey,
        category: "site-slow",
        priority: "low",
        title: `${r.url.replace(/^https?:\/\//, "")} took ${(r.latencyMs / 1000).toFixed(1)}s to respond`,
        fix: "Usually a cold start on a free tier, so safe to ignore unless it keeps happening. Otherwise check the host's region and bundle size.",
      });
    } else if (r.ok) resolveIssue(slowKey);
  }
  db()
    .prepare("DELETE FROM site_checks WHERE checked_at < ?")
    .run(new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString());
  setMeta("sites_checked_at", now);
  return results;
}
