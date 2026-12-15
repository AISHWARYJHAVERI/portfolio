/**
 * Sync and issue controls change the database, so they only work when the site
 * is opened on this machine. Anyone visiting a deployed copy sees read-only data.
 */
const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export const isLocalHost = (host: string | null | undefined) => !!host && LOCAL.test(host);

export function forbidUnlessLocal(request: Request): Response | null {
  if (isLocalHost(request.headers.get("host"))) return null;
  return Response.json(
    { error: "These controls only work on localhost.", category: "permission", priority: "low" },
    { status: 403 },
  );
}
