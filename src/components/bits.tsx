import type { Project, SiteStatus } from "@/shared/types";
import { Link } from "react-router";
import { LANG_COLOR, pct } from "@/lib/format";

const STATE_STYLE = {
  up: { color: "text-signal", label: "Online" },
  down: { color: "text-alarm", label: "Offline" },
  unknown: { color: "text-fog", label: "Not checked yet" },
} as const;

export function StatusDot({ state, className = "" }: { state: SiteStatus["state"]; className?: string }) {
  const s = STATE_STYLE[state];
  return (
    <span className={`relative inline-flex size-2 shrink-0 rounded-full bg-current ${s.color} ${state === "up" ? "pulse" : ""} ${className}`}>
      <span className="sr-only">{s.label}</span>
    </span>
  );
}

export function StatusText({ status }: { status: SiteStatus }) {
  if (status.state === "unknown") return <span className="text-fog">Not checked yet</span>;
  if (status.state === "down")
    return <span className="font-medium text-alarm">Offline{status.error ? `: ${status.error}` : ""}</span>;
  return (
    <span className="tabular text-mist">
      <span className="text-signal">Online</span> in {status.latencyMs} ms
      {status.uptime !== null && <span className="text-fog"> · {pct(status.uptime)} uptime</span>}
    </span>
  );
}

export function LanguageBar({ languages, height = 6 }: { languages: Project["languages"]; height?: number }) {
  if (!languages.length) return null;
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-veil/5" style={{ height }} role="img"
      aria-label={languages.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(", ")}>
      {languages.map((l) => (
        <span key={l.name} style={{ width: `${l.share * 100}%`, background: LANG_COLOR[l.name] ?? "#8a99a8" }} />
      ))}
    </div>
  );
}

export function LanguageLegend({ languages }: { languages: Project["languages"] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-mist">
      {languages.filter((l) => l.share >= 0.005).map((l) => (
        <li key={l.name} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: LANG_COLOR[l.name] ?? "#8a99a8" }} />
          {l.name} <span className="tabular text-fog">{(l.share * 100).toFixed(1)}%</span>
        </li>
      ))}
    </ul>
  );
}

export function StackList({ stack, limit }: { stack: string[]; limit?: number }) {
  const items = limit ? stack.slice(0, limit) : stack;
  const rest = limit ? stack.length - items.length : 0;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <li key={s} className="glass-thin rounded-full px-2.5 py-1 text-[12.5px] text-body">
          {s}
        </li>
      ))}
      {rest > 0 && <li className="px-1.5 py-1 text-[12.5px] text-fog">+{rest} more</li>}
    </ul>
  );
}

/** Response times as a small bar chart; failed checks are red ticks at full height. */
export function LatencySpark({ points, width = 220, height = 36 }: { points: { ms: number | null; ok: boolean; at: string }[]; width?: number; height?: number }) {
  if (points.length < 2) return <p className="text-[13px] text-fog">History appears after a few checks.</p>;
  const max = Math.max(...points.map((p) => p.ms ?? 0), 400);
  const bw = width / points.length;
  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block" role="img"
      aria-label={`Response times for the last ${points.length} checks`}>
      {points.map((p, i) => {
        const h = p.ok && p.ms !== null ? Math.max(2, (p.ms / max) * height) : height;
        return (
          <rect key={i} x={i * bw + 0.5} y={height - h} width={Math.max(1, bw - 1.5)} height={h} rx={1}
            style={{ fill: p.ok ? "color-mix(in srgb, var(--signal) 60%, transparent)" : "var(--alarm)" }}>
            <title>{`${p.ok ? `${p.ms} ms` : "Failed"} at ${new Date(p.at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}`}</title>
          </rect>
        );
      })}
    </svg>
  );
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={className}>
      {children}
    </a>
  );
}

export function ButtonLink({ href, children, primary = false, external = true }: { href: string; children: React.ReactNode; primary?: boolean; external?: boolean }) {
  const cls = primary
    ? "rounded-full bg-accent px-4 py-2 text-[14px] font-semibold text-on-accent transition hover:brightness-105"
    : "glass-thin rounded-full px-4 py-2 text-[14px] font-medium text-ink transition hover:bg-veil/10";
  if (external) return <ExternalLink href={href} className={cls}>{children}</ExternalLink>;
  // Paths inside the app navigate without reloading; #section links stay plain anchors.
  return href.startsWith("/") ? <Link to={href} className={cls}>{children}</Link> : <a href={href} className={cls}>{children}</a>;
}
