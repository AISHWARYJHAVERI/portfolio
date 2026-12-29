/**
 * Publishes dist/ to GitHub Pages: `npm run deploy` (which builds first).
 *
 * The built files go to the gh-pages branch as one new commit. Your current
 * branch, staged changes and working files are not touched. GitHub serves that
 * branch at the address in DOMAIN, whose runs-on.dev record is a CNAME to
 * aishwaryjhaveri.github.io.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const DOMAIN = "aishwaryjhaveri-portfolio.runs-on.dev";
const BRANCH = "gh-pages";
const DIST = path.resolve("dist");

function fail(priority: "HIGH" | "MEDIUM", category: string, what: string, fix: string): never {
  console.error(`\n[${priority} priority] [${category}] Deploy failed: ${what}\n  How to fix: ${fix}\n`);
  process.exit(1);
}

if (!existsSync(path.join(DIST, "index.html"))) {
  fail("HIGH", "Build", "dist/index.html is missing", "Run `npm run build` and check it finishes without errors.");
}

// GitHub Pages reads the custom domain from CNAME; .nojekyll serves the files exactly as built.
writeFileSync(path.join(DIST, "CNAME"), `${DOMAIN}\n`);
writeFileSync(path.join(DIST, ".nojekyll"), "");

// A separate index, so the files staged in this checkout stay as they are.
const temp = mkdtempSync(path.join(tmpdir(), "portfolio-deploy-"));
const env = { ...process.env, GIT_INDEX_FILE: path.join(temp, "index") };
const git = (...args: string[]) => execFileSync("git", args, { env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

let step = "reading the gh-pages branch";
try {
  const exists = git("ls-remote", "--heads", "origin", BRANCH) !== "";
  let parent: string | null = null;
  if (exists) {
    git("fetch", "--quiet", "origin", BRANCH);
    parent = git("rev-parse", "FETCH_HEAD");
  }

  step = "packing dist/";
  git("-c", "core.autocrlf=false", `--work-tree=${DIST}`, "add", "--all", "--force", ".");
  const tree = git("write-tree");

  if (parent && git("rev-parse", `${parent}^{tree}`) === tree) {
    console.log("Nothing changed since the last deploy.");
  } else {
    const source = git("rev-parse", "--short", "HEAD");
    const commit = git("commit-tree", tree, ...(parent ? ["-p", parent] : []), "-m", `Deploy site (built from ${source})`);
    step = "pushing to GitHub";
    git("push", "--quiet", "origin", `${commit}:refs/heads/${BRANCH}`);
    console.log(`Pushed ${commit.slice(0, 7)} to ${BRANCH}. GitHub usually publishes it within a few minutes: https://${DOMAIN}`);
  }
} catch (err) {
  const detail = String((err as { stderr?: string }).stderr || (err as Error).message).trim();
  rmSync(temp, { recursive: true, force: true });
  fail("HIGH", "GitHub", `${step}: ${detail}`, "Check your internet connection and `gh auth status`, then run `npm run deploy` again.");
}
rmSync(temp, { recursive: true, force: true });
