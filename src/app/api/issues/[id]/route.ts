import { setIgnored } from "@/lib/issues";
import { forbidUnlessLocal } from "@/lib/local-only";

/** PATCH /api/issues/:id  body: { "ignored": true | false } */
export async function PATCH(request: Request, ctx: RouteContext<"/api/issues/[id]">) {
  const denied = forbidUnlessLocal(request);
  if (denied) return denied;

  const id = Number((await ctx.params).id);
  const body = (await request.json().catch(() => null)) as { ignored?: unknown } | null;
  if (!Number.isInteger(id) || typeof body?.ignored !== "boolean") {
    return Response.json({ error: 'Send { "ignored": true } or { "ignored": false }.' }, { status: 400 });
  }
  if (!setIgnored(id, body.ignored)) return Response.json({ error: `Issue ${id} not found.` }, { status: 404 });
  return Response.json({ ok: true });
}
