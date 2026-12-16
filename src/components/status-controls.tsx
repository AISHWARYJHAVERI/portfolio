import { useState } from "react";
import { useData } from "@/data";

/**
 * Sync and Ignore talk to the dev-only API in server/vite-plugin.ts, so they
 * appear only under `npm run dev`. The live site is static and has no API.
 */
type Msg = { tone: "ok" | "error"; text: string } | null;

export function SyncButtons() {
  const { reload } = useData();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Msg>(null);

  async function run(target: "github" | "sites", label: string) {
    setBusy(target);
    setMsg(null);
    try {
      const res = await fetch(`/api/sync?target=${target}`, { method: "POST" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error ?? `Request failed with ${res.status}`);
      setMsg(
        target === "github"
          ? { tone: body.github.ok ? "ok" : "error", text: body.github.message }
          : { tone: body.sites.down ? "error" : "ok", text: `Checked ${body.sites.checked} sites, ${body.sites.down} offline` },
      );
      await reload();
    } catch (err) {
      setMsg({ tone: "error", text: `${label} failed: ${(err as Error).message}` });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button onClick={() => run("github", "Sync")} disabled={!!busy}
        className="rounded-full bg-accent px-4 py-2 text-[14px] font-semibold text-on-accent transition hover:brightness-105 disabled:opacity-60">
        {busy === "github" ? "Syncing…" : "Sync now"}
      </button>
      <button onClick={() => run("sites", "Site check")} disabled={!!busy}
        className="glass-thin rounded-full px-4 py-2 text-[14px] font-medium text-ink transition hover:bg-veil/10 disabled:opacity-60">
        {busy === "sites" ? "Checking…" : "Check sites"}
      </button>
      <p role="status" aria-live="polite" className={`text-[13.5px] ${msg?.tone === "error" ? "font-medium text-alarm" : "text-signal"}`}>
        {msg?.text}
      </p>
    </div>
  );
}

export function IgnoreButton({ id, ignored }: { id: number; ignored: boolean }) {
  const { reload } = useData();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/issues/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ignored: !ignored }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "Could not update");
      await reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="flex items-center gap-2">
      <button onClick={toggle} disabled={pending}
        className="glass-thin rounded-full px-3 py-1.5 text-[13px] font-medium text-ink transition hover:bg-veil/10 disabled:opacity-60">
        {ignored ? "Stop ignoring" : "Ignore"}
      </button>
      {error && <span className="text-[12.5px] text-alarm">{error}</span>}
    </span>
  );
}
