# Aishwary Jhaveri: portfolio

A portfolio that builds itself from GitHub and keeps an eye on every live project.

- **Projects come from GitHub.** A sync reads every repository: description, live URL, languages, commit count and recent commits, README, and the tech stack detected from each `package.json` (root, `server/`, `functions/`, …). It also reads the contribution calendar.
- **Live sites are monitored.** Every project with a live URL is requested every 10 minutes. The page shows whether each one is online, its response time, a latency history and its uptime.
- **Problems are listed by priority.** Sync failures, offline sites, rate limits and missing READMEs become issues on `/status`, each with a category, a priority (high, medium or low) and steps to fix it. High-priority unresolved issues are highlighted. Issues resolve themselves once the problem is gone, and you can ignore any of them.
- **Private repos stay private.** They show their description, languages, commit count and live site, but no code link, README or commit messages.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS v4, and SQLite through Node's built-in `node:sqlite`, so there's no database server or native module to install.

## Run it

Requires Node.js 22.13 or newer.

```powershell
npm install
npm run sync   # first import from GitHub into data/portfolio.db
npm run dev    # http://localhost:4783
```

GitHub access: the sync uses `GITHUB_TOKEN` if it's set (copy `.env.example` to `.env.local`). Otherwise it uses the token of the signed-in GitHub CLI (`gh auth login`). Without either, it falls back to public data at 60 requests an hour.

While the server runs, GitHub re-syncs every 6 hours and sites are checked every 10 minutes. On `/status` (on localhost only) you can also press **Sync now** or **Check sites**.

## Editing content

| What | Where |
| --- | --- |
| Name, title, intro, email, LinkedIn, resume | `src/content/profile.ts` |
| Project titles, taglines, categories, featured order, highlights, hidden repos | `src/content/projects.ts` |
| Theme (`"desert"` or `"harbor"`) | `theme` in `src/content/profile.ts` |
| Theme colours, glass effect, type | `src/app/globals.css` |

Two themes are built in. **desert** (the default) uses desert sand for about 60% of the page, olive drab for about 30% (the nav, the live panel, the lead project, the contact block) and signal yellow for about 10% (buttons, highlights). **harbor** is the original dark slate theme, kept as a fallback. Change `theme` in `profile.ts` to switch.

Leave a contact field empty and its button is hidden. The resume button appears only when `public/resume.pdf` exists. That file is git-ignored, so it isn't published with the code.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 4783 |
| `npm run build` / `npm start` | Production build and server on port 4783 |
| `npm run sync` | Sync GitHub and check sites once, printing any open issues |
| `npm run typecheck` / `npm run lint` | Type and lint checks |
