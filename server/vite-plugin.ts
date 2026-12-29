import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import path from "node:path";
import type { Plugin } from "vite";
import { profile } from "../src/content/profile";
import { syncGitHub } from "./github";
import { checkAllSites } from "./health";
import { setIgnored } from "./issues";
import { startScheduler } from "./scheduler";
import { buildSnapshot } from "./snapshot";
import { hasData } from "./store";

/** The React app fetches this in dev and on the live site. */
export const DATA_URL = "/data.json";

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return raw ? JSON.parse(raw) : {};
}

/** Only requests from this machine may change data; the dev server can be reached on the LAN with --host. */
const isLocal = (req: IncomingMessage) => /^(127\.|::1$|::ffff:127\.)/.test(req.socket.remoteAddress ?? "");

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Sets the page title and description, for the browser and for link previews, in a copy of index.html. */
function withMeta(html: string, title: string, description: string) {
  return html
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${escapeHtml(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
}

export function portfolio(): Plugin {
  let outDir = "dist";
  return {
    name: "portfolio-data",

    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },

    // Theme, title and description come from src/content/profile.ts.
    transformIndexHtml(html) {
      return withMeta(html, `${profile.name} · ${profile.title}`, profile.intro)
        // Chat apps ignore relative image addresses.
        .replace('content="/og.jpg"', `content="${profile.siteUrl}/og.jpg"`)
        .replace('data-theme="desert"', `data-theme="${profile.theme}"`)
        .replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${profile.theme === "desert" ? "#e9d2b0" : "#08131c"}$2`);
    },

    // Dev server only: data.json is built fresh on every request, plus the controls on /status.
    configureServer(server) {
      if (process.env.PORTFOLIO_SCHEDULER !== "off") startScheduler();

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        try {
          if (url.pathname === DATA_URL && req.method === "GET") return send(res, 200, buildSnapshot());

          if (!url.pathname.startsWith("/api/")) return next();
          if (!isLocal(req)) return send(res, 403, { error: "Controls only work from this computer." });

          if (url.pathname === "/api/sync" && req.method === "POST") {
            const target = url.searchParams.get("target") ?? "all";
            if (!["github", "sites", "all"].includes(target)) return send(res, 400, { error: "target must be github, sites or all" });
            const out: Record<string, unknown> = {};
            if (target !== "sites") out.github = await syncGitHub();
            if (target !== "github") {
              const results = await checkAllSites();
              out.sites = { checked: results.length, down: results.filter((r) => !r.ok).length };
            }
            return send(res, 200, out);
          }

          const m = url.pathname.match(/^\/api\/issues\/(\d+)$/);
          if (m && req.method === "PATCH") {
            const body = (await readJson(req)) as { ignored?: unknown };
            if (typeof body.ignored !== "boolean") return send(res, 400, { error: "Body must be { ignored: true | false }" });
            return setIgnored(Number(m[1]), body.ignored) ? send(res, 200, { ok: true }) : send(res, 404, { error: "No issue with that id" });
          }

          return send(res, 404, { error: `No API route ${req.method} ${url.pathname}` });
        } catch (err) {
          console.error("[portfolio]", err);
          return send(res, 500, { error: (err as Error).message });
        }
      });
    },

    // Build only: write data.json, and a copy of index.html for every route so
    // /status and /projects/<slug> load directly on a plain static host.
    writeBundle() {
      if (!hasData()) {
        throw new Error("data/db.json has no projects yet. Run `npm run sync` first, then build again.");
      }
      const snapshot = buildSnapshot();
      writeFileSync(path.join(outDir, DATA_URL.slice(1)), JSON.stringify(snapshot));

      const html = readFileSync(path.join(outDir, "index.html"), "utf8");
      const page = (route: string, title: string, description: string) => {
        const dir = path.join(outDir, route);
        mkdirSync(dir, { recursive: true });
        writeFileSync(path.join(dir, "index.html"), withMeta(html, `${title} · ${profile.name}`, description));
      };
      page("status", "Status", "Uptime and response times for every live project.");
      for (const p of snapshot.projects) page(`projects/${p.slug}`, p.title, p.tagline || profile.intro);
      writeFileSync(path.join(outDir, "404.html"), withMeta(html, `Page not found · ${profile.name}`, profile.intro));
    },
  };
}
