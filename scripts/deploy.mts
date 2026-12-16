/**
 * Publishes dist/ to https://<your-name>.runs-on.dev: `npm run deploy`
 * (which builds first).
 *
 * Needs a deploy token from https://runs-on.dev/manage ("Deploy token" card),
 * in RUNS_ON_TOKEN or in .env.local as RUNS_ON_TOKEN=... (never committed).
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { zipSync } from "fflate";

const DIST = path.resolve("dist");
const API = "https://runs-on.dev/api/sites/deploy";
// Limits from runs-on.dev's API docs.
const MAX_ZIP = 10 * 1024 * 1024;
const MAX_FILES = 500;

function token(): string | null {
  if (process.env.RUNS_ON_TOKEN) return process.env.RUNS_ON_TOKEN.trim();
  if (!existsSync(".env.local")) return null;
  const m = readFileSync(".env.local", "utf8").match(/^RUNS_ON_TOKEN=(.+)$/m);
  return m?.[1].trim().replace(/^["']|["']$/g, "") || null;
}

function fail(priority: "HIGH" | "MEDIUM", what: string, fix: string): never {
  console.error(`\n[${priority} priority] Deploy failed: ${what}\n  How to fix: ${fix}\n`);
  process.exit(1);
}

function walk(dir: string, out: Record<string, Uint8Array> = {}): Record<string, Uint8Array> {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out[path.relative(DIST, full).split(path.sep).join("/")] = readFileSync(full);
  }
  return out;
}

const t = token();
if (!t) fail("HIGH", "no deploy token", "Sign in at https://runs-on.dev/manage, mint a deploy token, then add RUNS_ON_TOKEN=<token> to .env.local and run `npm run deploy` again.");
if (!existsSync(path.join(DIST, "index.html"))) fail("HIGH", "dist/index.html is missing", "Run `npm run build` and check it finishes without errors.");

const files = walk(DIST);
const count = Object.keys(files).length;
if (count > MAX_FILES) fail("HIGH", `${count} files, the limit is ${MAX_FILES}`, "Remove unused files from public/.");
const zip = zipSync(files, { level: 9 });
if (zip.length > MAX_ZIP) fail("HIGH", `zip is ${(zip.length / 1048576).toFixed(1)} MB, the limit is 10 MB`, "Shrink large files in public/ (images, the resume PDF).");
console.log(`Uploading ${count} files (${(zip.length / 1024).toFixed(0)} KB zipped)…`);

const form = new FormData();
form.append("site", new Blob([zip], { type: "application/zip" }), "site.zip");
const res = await fetch(API, { method: "POST", headers: { Authorization: `Bearer ${t}` }, body: form });
const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;

if (!res.ok) {
  const code = String(body.error ?? res.status);
  const fixes: Record<number, string> = {
    401: "The token is missing, wrong or expired (they last 30 days). Mint a new one at https://runs-on.dev/manage.",
    403: "The token doesn't cover a name. Claim your name at https://runs-on.dev first, then mint the token again.",
    413: "The site is over 10 MB zipped. Shrink files in public/.",
    429: `Rate limited. Wait ${res.headers.get("retry-after") ?? "a minute"} seconds and run it again.`,
  };
  fail(res.status >= 500 ? "MEDIUM" : "HIGH", `${res.status} ${code}${body.detail ? `: ${body.detail}` : ""}`, fixes[res.status] ?? "Run it again in a minute; if it keeps failing, check https://runs-on.dev for an outage.");
}
console.log("Deployed:", JSON.stringify(body, null, 2));
