import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { checkFromBrowser, type BrowserCheck } from "./lib/live-check";
import type { Issue, Project, Snapshot } from "./shared/types";

const DATA_URL = "/data.json";
/** Re-check live sites while the page stays open. */
const RECHECK_MS = 5 * 60_000;

type Data = {
  snapshot: Snapshot;
  /** Projects with each live site's status replaced by the browser's own check, once it finishes. */
  projects: Project[];
  /** Issues from the last sync, plus sites the browser could not reach. */
  issues: Issue[];
  /** "checking" until the first round of browser checks finishes; "blocked" if the browser could not check any site. */
  liveState: "checking" | "done" | "blocked";
  now: number;
  /** Fetch data.json again (after Sync now in dev). */
  reload: () => Promise<void>;
};

type LoadState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; snapshot: Snapshot };

const DataContext = createContext<Data | null>(null);

export function useData(): Data {
  const d = useContext(DataContext);
  if (!d) throw new Error("useData must be used inside <DataProvider>");
  return d;
}

async function fetchSnapshot(): Promise<Snapshot> {
  const res = await fetch(DATA_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`${DATA_URL} returned ${res.status}`);
  return (await res.json()) as Snapshot;
}

function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/** Checks every live site from this browser now, then every few minutes. */
function useBrowserChecks(projects: Project[] | null) {
  const [checks, setChecks] = useState<Record<string, BrowserCheck>>({});
  const [state, setState] = useState<Data["liveState"]>("checking");
  const targets = useMemo(() => (projects ?? []).filter((p) => p.liveUrl).map((p) => ({ repo: p.repo, url: p.liveUrl! })), [projects]);

  useEffect(() => {
    if (!targets.length) return;
    let cancelled = false;
    const run = async () => {
      if (!navigator.onLine) return;
      const results = await Promise.all(targets.map(async (t) => [t.repo, await checkFromBrowser(t.url)] as const));
      if (cancelled) return;
      // Every site failing at once points at this browser (offline, an ad blocker, a strict network),
      // not at the sites, so keep the last synced status instead of showing everything as offline.
      if (results.length > 1 && results.every(([, r]) => !r.ok)) {
        setState("blocked");
        return;
      }
      setChecks(Object.fromEntries(results));
      setState("done");
    };
    run();
    const t = setInterval(run, RECHECK_MS);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [targets]);

  return { checks, state };
}

function mergeChecks(projects: Project[], checks: Record<string, BrowserCheck>): Project[] {
  return projects.map((p) => {
    const c = checks[p.repo];
    if (!p.liveUrl || !c) return p;
    return {
      ...p,
      status: { ...p.status, state: c.ok ? "up" : "down", latencyMs: c.ms, checkedAt: c.at, error: c.error, source: "browser" },
    };
  });
}

/** Sites the browser couldn't reach become high-priority issues; sync issues the browser disproves are marked resolved. */
function mergeIssues(snapshotIssues: Issue[], projects: Project[], checks: Record<string, BrowserCheck>): Issue[] {
  const byRepo = new Map(projects.map((p) => [p.repo, p]));
  const issues = snapshotIssues.map((i) => {
    const m = i.key.match(/^site:(.+):down$/);
    const c = m && checks[m[1]];
    if (!i.resolvedAt && c?.ok) {
      return { ...i, resolvedAt: c.at, detail: `Your browser reached it just now. ${i.detail ?? ""}`.trim() };
    }
    return i;
  });
  const fromBrowser: Issue[] = [];
  let id = -1;
  for (const [repo, c] of Object.entries(checks)) {
    const p = byRepo.get(repo);
    if (c.ok || !p?.liveUrl || issues.some((i) => i.key === `site:${repo}:down` && !i.resolvedAt)) continue;
    fromBrowser.push({
      id: id--,
      key: `browser:${repo}:down`,
      category: "site-down",
      priority: "high",
      title: `${p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")} did not respond to your browser`,
      detail: c.error,
      fix: "Open the URL to confirm. If it's down for you too, check the hosting dashboard (Vercel, Firebase, Cloudflare) for a failed deploy or paused project and redeploy. If it opens fine, your network may be blocking it; safe to ignore.",
      firstSeen: c.at,
      lastSeen: c.at,
      resolvedAt: null,
      ignored: false,
      fromBrowser: true,
    });
  }
  return [...fromBrowser, ...issues];
}

export function DataProvider({ children, fallback, error }: { children: ReactNode; fallback: ReactNode; error: (message: string) => ReactNode }) {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const now = useNow();

  const reload = useCallback(async () => {
    try {
      setLoad({ status: "ready", snapshot: await fetchSnapshot() });
    } catch (err) {
      setLoad({ status: "error", message: (err as Error).message });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchSnapshot().then(
      (snapshot) => !cancelled && setLoad({ status: "ready", snapshot }),
      (err: Error) => !cancelled && setLoad({ status: "error", message: err.message }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const snapshot = load.status === "ready" ? load.snapshot : null;
  const { checks, state } = useBrowserChecks(snapshot?.projects ?? null);

  const value = useMemo<Data | null>(() => {
    if (!snapshot) return null;
    const projects = mergeChecks(snapshot.projects, checks);
    return { snapshot, projects, issues: mergeIssues(snapshot.issues, projects, checks), liveState: state, now, reload };
  }, [snapshot, checks, state, now, reload]);

  if (load.status === "error") return error(load.message);
  if (!value) return fallback;
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
