<div align="center">

<img src="public/favicon.svg" width="72" alt="AJ logo">

# Aishwary Jhaveri

**AI/ML & Full-Stack Developer**

My portfolio: the products I've built, how each one works, and whether it's online right now.

### [Visit the live site →](https://aishwaryjhaveri-portfolio.runs-on.dev)

[LinkedIn](https://www.linkedin.com/in/aishwary-jhaveri/) · [GitHub](https://github.com/AISHWARYJHAVERI) · [Resume](https://aishwaryjhaveri-portfolio.runs-on.dev/resume.pdf)

<a href="https://aishwaryjhaveri-portfolio.runs-on.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/night.webp">
    <img src="docs/day.webp" alt="The portfolio's home page, with a hanging lamp beside the name and screenshots of two projects">
  </picture>
</a>

</div>

## What's on the site

- **Case studies.** The main projects each have a real screenshot and a short story: the problem, what I built, and the result.
- **A lamp that turns on night mode.** Pull its chain and the dark theme spreads out from the bulb. The site remembers your choice.
- **A 3D skills globe.** Drag it, or pick a skill to see which projects used it. It's drawn on a canvas with no 3D library.
- **Live status checks.** Your own browser contacts each project and shows whether it answered, and how fast.
- **Automatic project data.** Descriptions, tech stacks and activity are read from GitHub, so they stay current.

<img src="docs/skills.webp" alt="The skills section at night, with a globe of technology logos">

## Featured projects

| Project | What it does | Links |
| --- | --- | --- |
| **Wishlist** | Snap a photo of anything and see today's lowest price across Indian stores | [Live](https://wishlist.toget.workers.dev) · [Code](https://github.com/AISHWARYJHAVERI/Wishlist) |
| **Verve AI** | Mock interviews by voice, text or code, with a scored report and a 7-day plan | [Case study](https://aishwaryjhaveri-portfolio.runs-on.dev/projects/verve-ai/) · [Code](https://github.com/AISHWARYJHAVERI/Verve-AI) |
| **HoneyBunny Events** | A workspace for running events, built on Firebase | [Live](https://honeybunny-events.web.app) · [Code](https://github.com/AISHWARYJHAVERI/HoneyBunny.Events) |
| **QR App** | Creates and scans QR codes, manages users and imports from Excel | [Live](https://qr-app-rust.vercel.app) · [Code](https://github.com/AISHWARYJHAVERI/QR-App) |

[See every project →](https://aishwaryjhaveri-portfolio.runs-on.dev/#work)

## Built with

React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router · Node.js · GitHub Pages · [runs-on.dev](https://runs-on.dev)

## Run it yourself

You need Node.js 22.13 or newer.

```bash
git clone https://github.com/AISHWARYJHAVERI/portfolio.git
cd portfolio
npm install
npm run sync   # import projects from GitHub
npm run dev    # open http://localhost:4783
```

The sync uses `GITHUB_TOKEN` if it's set (copy `.env.example` to `.env.local`), then the signed-in GitHub CLI (`gh auth login`). With neither, it reads public data only, at 60 requests an hour.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site locally. GitHub re-syncs every 6 hours, sites are checked every 10 minutes |
| `npm run sync` | Refresh GitHub data and check every site once |
| `npm run build` | Build the static site into `dist/` |
| `npm run preview` | Open that build on port 4783 |
| `npm run deploy` | Build and publish to GitHub Pages |
| `npm run typecheck` / `npm run lint` | Check types and code style |

## How it works

```mermaid
flowchart LR
  A[GitHub repos] -->|npm run sync| B[(data/db.json)]
  B -->|npm run deploy| C[Static site]
  C --> D[GitHub Pages]
  D --> E[runs-on.dev address]
  F[Your browser] -->|opens| E
  F -->|checks| G[Live projects]
```

| Folder | What's inside |
| --- | --- |
| `src/` | The React app: pages, components and styles |
| `src/content/` | Everything written by hand: profile, projects, case studies, skills, experience |
| `server/` | GitHub sync, site checks and the issue list |
| `scripts/` | The `sync` and `deploy` commands |

**Problems are easy to spot.** A failed sync or an offline site becomes an issue on the [Status page](https://aishwaryjhaveri-portfolio.runs-on.dev/status/), with a category, a priority and steps to fix it. High-priority issues are highlighted, and an issue closes itself once the problem is gone.

**Private repos stay private.** They show a description, languages and live site, but never a code link, README or commit messages.

<details>
<summary><b>Editing the content</b></summary>

| What | Where |
| --- | --- |
| Name, title, intro, contact links, site address, theme | `src/content/profile.ts` |
| Project titles, taglines, order, hidden repos | `src/content/projects.ts` |
| Case study text and screenshots | `src/content/case-studies.ts`, `public/shots/` |
| Skills on the globe | `src/content/skills.ts` |
| Internships, education, awards | `src/content/experience.ts` |
| Colours and type, day and night | `src/styles.css` |
| Logo and link preview picture | `public/favicon.svg`, `public/og.jpg` |

The resume button appears when `public/resume.pdf` exists at build time. Git ignores that file on `main`, but deploying publishes it on the live site and in the public `gh-pages` branch.

</details>

<details>
<summary><b>Publishing</b></summary>

1. Run `npm run sync` for fresh data.
2. Run `npm run deploy`. It builds the site and pushes `dist/` to the `gh-pages` branch, which GitHub Pages serves.

Pushing to `main` alone doesn't update the live site. To undo a bad deploy, revert its commit on `gh-pages`.

The address is set in three places: `DOMAIN` in `scripts/deploy.mts`, `siteUrl` in `src/content/profile.ts`, and the CNAME record at https://runs-on.dev/manage, which points to `aishwaryjhaveri.github.io`.

</details>
