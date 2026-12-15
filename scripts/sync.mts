/**
 * One-off sync from the command line: `npm run sync`
 * Pulls every repo from GitHub into data/portfolio.db, then pings each live site.
 */
import { syncGitHub } from "../src/lib/github";
import { checkAllSites } from "../src/lib/health";
import { listIssues } from "../src/lib/issues";

const started = Date.now();
const gh = await syncGitHub();
console.log(`GitHub: ${gh.message}`);

const sites = await checkAllSites();
for (const s of sites) {
  const mark = s.ok ? "up  " : "DOWN";
  console.log(`  ${mark} ${String(s.latencyMs ?? "-").padStart(5)} ms  ${s.url}${s.error ? `  (${s.error})` : ""}`);
}

const open = listIssues().filter((i) => !i.ignored);
if (open.length) {
  console.log(`\nOpen issues (${open.length}):`);
  for (const i of open) console.log(`  [${i.priority.toUpperCase()}] ${i.category}: ${i.title}\n         fix: ${i.fix}`);
}
console.log(`\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s`);
