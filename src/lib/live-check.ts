/**
 * Checks a live site from the visitor's browser.
 *
 * The request uses `no-cors`, so the browser never shows us the response, only
 * whether the site answered at all. That means a site that answers with an
 * error page (HTTP 500) still counts as up here; the sync's server-side check
 * is the one that sees status codes.
 */
export type BrowserCheck = { ok: boolean; ms: number | null; at: string; error: string | null };

const TIMEOUT_MS = 10_000;

export async function checkFromBrowser(url: string): Promise<BrowserCheck> {
  const started = performance.now();
  const at = new Date().toISOString();
  try {
    await fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit", signal: AbortSignal.timeout(TIMEOUT_MS) });
    return { ok: true, ms: Math.round(performance.now() - started), at, error: null };
  } catch (err) {
    const timedOut = (err as Error).name === "TimeoutError";
    return { ok: false, ms: null, at, error: timedOut ? `No response within ${TIMEOUT_MS / 1000}s` : "Could not connect" };
  }
}
