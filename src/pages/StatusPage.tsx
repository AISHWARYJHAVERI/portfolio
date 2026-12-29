import { Link } from "react-router";
import { useData } from "@/data";
import { CATEGORY_LABEL, PRIORITY_GUIDANCE, type Issue, type IssuePriority } from "@/shared/types";
import { hostOf, pct, timeAgo } from "@/lib/format";
import { useTitle } from "@/lib/use-title";
import { ExternalLink, LatencySpark, StatusDot, StatusText } from "@/components/bits";
import { Activity } from "@/components/activity";
import { IgnoreButton, SyncButtons } from "@/components/status-controls";

/** Sync and Ignore need the dev server's API, so they only show under `npm run dev`. */
const local = import.meta.env.DEV;

const PRIORITY_STYLE = {
  high: {
    badge: "bg-alarm text-on-status",
    row: "issue-high border-l-4",
    label: "High",
  },
  medium: { badge: "bg-amber/90 text-on-status", row: "border-amber/45 bg-amber/[0.06]", label: "Medium" },
  low: { badge: "bg-veil/12 text-mist", row: "border-veil/8 bg-veil/[0.04]", label: "Low" },
} as const;

export function StatusPage() {
  useTitle("Status");
  const { projects, issues: all, snapshot, now, liveState } = useData();
  const live = projects.filter((p) => p.liveUrl);
  const open = all.filter((i) => !i.resolvedAt);
  const resolved = all.filter((i) => i.resolvedAt).slice(0, 8);
  const counts: Record<IssuePriority, number> = { high: 0, medium: 0, low: 0 };
  for (const i of open) if (!i.ignored) counts[i.priority]++;
  const up = live.filter((p) => p.status.state === "up").length;

  return (
    <div className="pt-28 sm:pt-32">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] font-bold leading-none tracking-[-0.035em]">Status</h1>
          <p className="mt-4 max-w-[56ch] text-[17px] text-mist">
            {liveState === "checking"
              ? "Your browser is requesting each live project now."
              : liveState === "done"
                ? "Your browser just requested each live project."
                : "Your browser couldn’t reach any live project, so this shows the last sync."}{" "}
            <span className={up === live.length ? "text-signal" : "font-semibold text-alarm"}>
              {up} of {live.length} sites are online.
            </span>
          </p>
          <p className="mt-2 text-[13.5px] text-fog">
            GitHub synced {timeAgo(snapshot.githubSyncedAt, now)}. History below is from the sync, last run {timeAgo(snapshot.sitesCheckedAt, now)}.
          </p>
        </div>
        {local && <SyncButtons />}
      </header>

      {/* Issues come first when something important is wrong. */}
      <section aria-labelledby="issues-h" className="mt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="issues-h" className="font-display text-2xl font-semibold tracking-tight">Issues</h2>
          <p className="tabular flex gap-2 text-[13px]">
            <span className={`rounded-full px-2.5 py-1 ${counts.high ? "bg-alarm font-semibold text-on-status" : "bg-veil/8 text-mist"}`}>{counts.high} high</span>
            <span className={`rounded-full px-2.5 py-1 ${counts.medium ? "bg-amber/90 font-semibold text-on-status" : "bg-veil/8 text-mist"}`}>{counts.medium} medium</span>
            <span className="rounded-full bg-veil/8 px-2.5 py-1 text-mist">{counts.low} low</span>
          </p>
        </div>
        {open.length === 0 ? (
          <p className="glass rounded-panel p-6 text-mist">No open issues. Sync and site checks are running cleanly.</p>
        ) : (
          <ul className="grid gap-3">
            {open.map((i) => <IssueRow key={i.key} issue={i} now={now} />)}
          </ul>
        )}
        {resolved.length > 0 && (
          <details className="mt-4 text-[14px] text-mist">
            <summary className="cursor-pointer text-fog hover:text-mist">Recently resolved ({resolved.length})</summary>
            <ul className="mt-3 grid gap-1.5 pl-4">
              {resolved.map((i) => (
                <li key={i.key}>{i.title} <span className="text-fog">, resolved {timeAgo(i.resolvedAt, now)}</span></li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section aria-labelledby="sites-h" className="mt-14">
        <h2 id="sites-h" className="mb-5 font-display text-2xl font-semibold tracking-tight">Live sites</h2>
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          {live.map((p) => (
            <li key={p.slug} className={`glass rounded-panel p-6 ${p.status.state === "down" ? "ring-1 ring-alarm/60" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link to={`/projects/${p.slug}`} className="font-display text-xl font-semibold tracking-tight hover:text-accent-text">{p.title}</Link>
                  <ExternalLink href={p.liveUrl!} className="mt-0.5 flex items-center gap-2 truncate text-[13.5px] text-mist hover:text-ink">
                    <StatusDot state={p.status.state} /> {hostOf(p.liveUrl!)}
                  </ExternalLink>
                </div>
                <div className="text-right">
                  <p className="tabular font-display text-2xl font-semibold tracking-tight">{pct(p.status.uptime)}</p>
                  <p className="text-[12px] text-fog">uptime, {p.status.checks} checks</p>
                </div>
              </div>
              <div className="mt-5"><LatencySpark points={p.history} height={44} /></div>
              <p className="mt-3 text-[13.5px]"><StatusText status={p.status} /></p>
            </li>
          ))}
        </ul>
      </section>

      <Activity />
    </div>
  );
}

function IssueRow({ issue: i, now }: { issue: Issue; now: number }) {
  const s = PRIORITY_STYLE[i.priority];
  const important = i.priority === "high" && !i.ignored;
  return (
    <li className={`rounded-tile border p-5 backdrop-blur-2xl ${i.ignored ? "border-veil/5 bg-veil/[0.03] opacity-60" : s.row}`}>
      <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${s.badge}`}>{s.label} priority</span>
        <span className="rounded-full bg-veil/8 px-2.5 py-0.5 text-mist">{CATEGORY_LABEL[i.category]}</span>
        {important && <span className="flex items-center gap-1.5 font-semibold text-alarm"><span className="relative size-1.5 rounded-full bg-alarm pulse" />Important: unresolved</span>}
        {i.fromBrowser && <span className="rounded-full bg-veil/8 px-2.5 py-0.5 text-mist">Found by your browser</span>}
        {i.ignored && <span className="text-fog">Ignored</span>}
        <span className="ml-auto text-fog">First seen {timeAgo(i.firstSeen, now)}</span>
      </div>
      <p className={`mt-3 text-[16px] ${important ? "font-semibold text-ink" : "font-medium text-ink"}`}>{i.title}</p>
      {i.detail && <p className="mt-1 text-[14px] text-mist">{i.detail}</p>}
      <div className="mt-4 grid gap-1.5 rounded-xl bg-shade/20 p-4 text-[14px]">
        <p><span className="font-semibold text-ink">How to fix: </span><span className="text-body">{i.fix}</span></p>
        <p className="text-fog">{PRIORITY_GUIDANCE[i.priority]}</p>
      </div>
      {local && !i.fromBrowser && <div className="mt-4"><IgnoreButton id={i.id} ignored={i.ignored} /></div>}
    </li>
  );
}
