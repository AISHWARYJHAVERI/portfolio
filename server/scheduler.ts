import { db, save } from "./store";
import { syncGitHub } from "./github";
import { checkAllSites } from "./health";
import { reportIssue, resolveIssue } from "./issues";

const GITHUB_EVERY_MS = Number(process.env.GITHUB_SYNC_MINUTES ?? 360) * 60_000; // 6 h
const SITES_EVERY_MS = Number(process.env.SITE_CHECK_MINUTES ?? 10) * 60_000; // 10 min

declare global {
  var __portfolioScheduler: boolean | undefined;
}

const age = (iso: string | null) => (iso ? Date.now() - Date.parse(iso) : Infinity);

async function safely(name: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    resolveIssue(`scheduler:${name}`);
    save();
  } catch (err) {
    console.error(`[portfolio] ${name} failed:`, err);
    reportIssue({
      key: `scheduler:${name}`,
      category: "database",
      priority: "medium",
      title: `Background ${name} crashed`,
      detail: (err as Error).message,
      fix: "Check the terminal running `npm run dev` for the stack trace. If data/db.json is corrupt, stop the server, delete it and run `npm run sync`.",
    });
    save();
  }
}

/** Keeps GitHub data and site checks fresh while `npm run dev` runs. Started once by the dev API plugin. */
export function startScheduler() {
  if (globalThis.__portfolioScheduler) return;
  globalThis.__portfolioScheduler = true;

  const tick = async () => {
    if (age(db().meta.githubSyncedAt) >= GITHUB_EVERY_MS) await safely("GitHub sync", syncGitHub);
    if (age(db().meta.sitesCheckedAt) >= SITES_EVERY_MS) await safely("site check", checkAllSites);
  };
  // First run shortly after boot so it doesn't compete with the first page compile.
  setTimeout(tick, 3_000);
  setInterval(tick, 60_000).unref();
}
