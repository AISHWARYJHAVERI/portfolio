# Aishwary Jhaveri: portfolio

A portfolio that builds itself from GitHub and checks every live project. Live at **https://aishwaryjhaveri-portfolio.runs-on.dev**.

- **Projects come from GitHub.** A sync reads every repository: description, live URL, languages, commit count and recent commits, README, and the tech stack detected from each `package.json` (root, `server/`, `functions/`, …). It also reads the contribution calendar.
- **Live sites are checked from the visitor's browser.** When someone opens the page, their browser requests each live project and shows whether it answered and how fast. The uptime history comes from the sync's own checks.
- **Problems are listed by priority.** Sync failures, offline sites, rate limits and missing READMEs become issues on `/status`, each with a category, a priority (high, medium or low) and steps to fix it. High-priority unresolved issues are highlighted. Issues resolve themselves once the problem is gone, and you can ignore any of them locally.
- **Private repos stay private.** They show their description, languages, commit count and live site, but no code link, README or commit messages.

## How it fits together

| Part | Where | What it does |
| --- | --- | --- |
| React app | `src/` | Vite, React 19, React Router, Tailwind CSS v4. Reads `/data.json` and renders every page. |
| Database | `data/db.json` | One JSON file (git-ignored). Repos, commits, site checks (14 days), contribution calendar, issues. |
| Node side | `server/`, `scripts/` | GitHub sync, site checks, issues, and the snapshot that becomes `data.json`. |
| Dev API | `server/vite-plugin.ts` | Under `npm run dev` only: serves `data.json` fresh, runs the sync on a schedule, and handles Sync now, Check sites and Ignore. |
| Build | `npm run build` | Writes `dist/` with `data.json` and an `index.html` for every route, so it runs on any static host. |

The live site is static: it has no server and no API, so Sync and Ignore exist only on your computer. Run a sync and deploy again to update it.

## Run it

Requires Node.js 22.13 or newer.

```powershell
npm install
npm run sync   # first import from GitHub into data/db.json
npm run dev    # http://localhost:4783
```

GitHub access: the sync uses `GITHUB_TOKEN` if it's set (copy `.env.example` to `.env.local`). Otherwise it uses the token of the signed-in GitHub CLI (`gh auth login`). Without either, it falls back to public data at 60 requests an hour.

While `npm run dev` runs, GitHub re-syncs every 6 hours and sites are checked every 10 minutes.

## Deploy

GitHub Pages hosts the site and runs-on.dev supplies the address.

1. Run `npm run sync` for fresh data.
2. Run `npm run deploy`. It builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

The address is set in two places: `DOMAIN` in `scripts/deploy.mts` (written to the `CNAME` file), and the CNAME record at https://runs-on.dev/manage, which points to `aishwaryjhaveri.github.io`.

To undo a bad deploy, revert its commit on the `gh-pages` branch.

## Editing content

| What | Where |
| --- | --- |
| Name, title, intro, email, LinkedIn, resume | `src/content/profile.ts` |
| Project titles, taglines, categories, featured order, highlights, hidden repos | `src/content/projects.ts` |
| The problem, build and result text for each project, and its screenshot | `src/content/case-studies.ts`, `public/shots/` |
| Skills on the globe | `src/content/skills.ts` |
| Internships, education, awards | `src/content/experience.ts` |
| Theme (`"desert"` or `"harbor"`) | `theme` in `src/content/profile.ts` |
| Theme colours, glass effect, type | `src/styles.css` |

Two themes are built in. **desert** (the default) uses desert sand for about 60% of the page, olive drab for about 30% and signal yellow for about 10%. **harbor** is the original dark slate theme, kept as a fallback.

The resume button appears when `public/resume.pdf` exists at build time. The file is git-ignored on `main`, but deploying publishes it on the live site and in the public `gh-pages` branch.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server and dev API on port 4783 |
| `npm run sync` | Sync GitHub and check sites once, printing any open issues |
| `npm run build` / `npm run preview` | Static build in `dist/`, and a preview of it on port 4783 |
| `npm run deploy` | Build and publish to GitHub Pages |
| `npm run typecheck` / `npm run lint` | Type and lint checks |
