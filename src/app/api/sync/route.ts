import { syncGitHub } from "@/lib/github";
import { checkAllSites } from "@/lib/health";
import { forbidUnlessLocal } from "@/lib/local-only";

/** POST /api/sync?target=github|sites|all */
export async function POST(request: Request) {
  const denied = forbidUnlessLocal(request);
  if (denied) return denied;

  const target = new URL(request.url).searchParams.get("target") ?? "all";
  try {
    const github = target === "sites" ? null : await syncGitHub();
    const sites = target === "github" ? null : await checkAllSites();
    return Response.json({
      ok: (github?.ok ?? true) && (sites?.every((s) => s.ok) ?? true),
      github,
      sites: sites && { checked: sites.length, down: sites.filter((s) => !s.ok).length },
    });
  } catch (err) {
    return Response.json({ ok: false, error: (err as Error).message, category: "database", priority: "high" }, { status: 500 });
  }
}
