import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { allProjects, latencyHistory, syncTimes } from "@/lib/projects";
import { CATEGORY_LABEL, PRIORITY_GUIDANCE, issueCounts, listIssues, type Issue } from "@/lib/issues";
import { isLocalHost } from "@/lib/local-only";
import { hostOf, pct, requestNow, timeAgo } from "@/lib/format";
import { ExternalLink, LatencySpark, StatusDot, StatusText } from "@/components/bits";
import { IgnoreButton, SyncButtons } from "@/components/status-controls";

export const metadata: Metadata = { title: "Status", description: "Uptime and response times for every live project." };

export default function StatusPage() {
  return (
    <Suspense fallback={<div className="glass mt-16 h-96 rounded-panel" aria-busy />}>
      <StatusContent />
    </Suspense>
  );
}

const PRIORITY_STYLE = {
  high: {
    badge: "bg-alarm text-harbor-deep",
    row: "border-alarm/70 bg-[linear-gradient(90deg,rgba(255,93,93,0.16),rgba(255,93,93,0.04))] shadow-[0_0_0_1px_rgba(255,93,93,0.25),0_20px_50px_-25px_rgba(255,93,93,0.5)] border-l-4",
    label: "High",
  },
  medium: { badge: "bg-amber/90 text-harbor-deep", row: "border-amber/45 bg-amber/[0.06]", label: "Medium" },
  low: { badge: "bg-white/12 text-mist", row: "border-white/8 bg-white/[0.04]", label: "Low" },
} as const;

async function StatusContent() {
  await connection();
  const local = isLocalHost((await headers()).get("host"));
  const now = await requestNow();
  const live = allProjects().filter((p) => p.liveUrl);
  const times = syncTimes();
  const counts = issueCounts();
  const issues = listIssues({ includeResolved: true }).slice(0, 40);
  const open = issues.filter((i) => !i.resolved_at);
  const resolved = issues.filter((i) => i.resolved_at).slice(0, 8);
  const up = live.filter((p) => p.status.state === "up").length;

  return (
    <div className="pt-12 sm:pt-16">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] font-bold leading-none tracking-[-0.035em]">Status</h1>
          <p className="mt-4 max-w-[56ch] text-[17px] text-mist">
            Every live project is requested every 10 minutes from this server.{" "}
            <span className={up === live.length ? "text-signal" : "font-semibold text-alarm"}>
              {up} of {live.length} sites are online.
            </span>
          </p>
          <p className="mt-2 text-[13.5px] text-fog">
            GitHub synced {timeAgo(times.github, now)}. Sites checked {timeAgo(times.sites, now)}.
          </p>
        </div>
        {local && <SyncButtons />}
      </header>

      {/* Issues come first when something important is wrong. */}
      <section aria-labelledby="issues-h" className="mt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="issues-h" className="font-display text-2xl font-semibold tracking-tight">Issues</h2>
          <p className="tabular flex gap-2 text-[13px]">
            <span className={`rounded-full px-2.5 py-1 ${counts.high ? "bg-alarm font-semibold text-harbor-deep" : "bg-white/8 text-mist"}`}>{counts.high} high</span>
            <span className={`rounded-full px-2.5 py-1 ${counts.medium ? "bg-amber/90 font-semibold text-harbor-deep" : "bg-white/8 text-mist"}`}>{counts.medium} medium</span>
            <span className="rounded-full bg-white/8 px-2.5 py-1 text-mist">{counts.low} low</span>
          </p>
        </div>
        {open.length === 0 ? (
          <p className="glass rounded-panel p-6 text-mist">No open issues. Sync and site checks are running cleanly.</p>
        ) : (
          <ul className="grid gap-3">
            {open.map((i) => <IssueRow key={i.id} issue={i} local={local} now={now} />)}
          </ul>
        )}
        {resolved.length > 0 && (
          <details className="mt-4 text-[14px] text-mist">
            <summary className="cursor-pointer text-fog hover:text-mist">Recently resolved ({resolved.length})</summary>
            <ul className="mt-3 grid gap-1.5 pl-4">
              {resolved.map((i) => (
                <li key={i.id}>{i.title} <span className="text-fog">, resolved {timeAgo(i.resolved_at, now)}</span></li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section aria-labelledby="sites-h" className="mt-14">
        <h2 id="sites-h" className="mb-5 font-display text-2xl font-semibold tracking-tight">Live sites</h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {live.map((p) => (
            <li key={p.slug} className={`glass rounded-panel p-6 ${p.status.state === "down" ? "ring-1 ring-alarm/60" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link href={`/projects/${p.slug}`} className="font-display text-xl font-semibold tracking-tight hover:text-white">{p.title}</Link>
                  <ExternalLink href={p.liveUrl!} className="mt-0.5 flex items-center gap-2 truncate text-[13.5px] text-mist hover:text-ink">
                    <StatusDot state={p.status.state} /> {hostOf(p.liveUrl!)}
                  </ExternalLink>
                </div>
                <div className="text-right">
                  <p className="tabular font-display text-2xl font-semibold tracking-tight">{pct(p.status.uptime)}</p>
                  <p className="text-[12px] text-fog">uptime, {p.status.checks} checks</p>
                </div>
              </div>
              <div className="mt-5"><LatencySpark points={latencyHistory(p.repo, 72)} height={44} /></div>
              <p className="mt-3 text-[13.5px]"><StatusText status={p.status} /></p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function IssueRow({ issue: i, local, now }: { issue: Issue; local: boolean; now: number }) {
  const s = PRIORITY_STYLE[i.priority];
  const important = i.priority === "high" && !i.ignored;
  return (
    <li className={`rounded-tile border p-5 backdrop-blur-2xl ${i.ignored ? "border-white/5 bg-white/[0.03] opacity-60" : s.row}`}>
      <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${s.badge}`}>{s.label} priority</span>
        <span className="rounded-full bg-white/8 px-2.5 py-0.5 text-mist">{CATEGORY_LABEL[i.category]}</span>
        {important && <span className="flex items-center gap-1.5 font-semibold text-alarm"><span className="relative size-1.5 rounded-full bg-alarm pulse" />Important: unresolved</span>}
        {i.ignored === 1 && <span className="text-fog">Ignored</span>}
        <span className="ml-auto text-fog">First seen {timeAgo(i.first_seen, now)}</span>
      </div>
      <p className={`mt-3 text-[16px] ${important ? "font-semibold text-ink" : "font-medium text-ink"}`}>{i.title}</p>
      {i.detail && <p className="mt-1 text-[14px] text-mist">{i.detail}</p>}
      <div className="mt-4 grid gap-1.5 rounded-xl bg-black/20 p-4 text-[14px]">
        <p><span className="font-semibold text-ink">How to fix: </span><span className="text-[#c9d4dd]">{i.fix}</span></p>
        <p className="text-fog">{PRIORITY_GUIDANCE[i.priority]}</p>
      </div>
      {local && <div className="mt-4"><IgnoreButton id={i.id} ignored={i.ignored === 1} /></div>}
    </li>
  );
}
