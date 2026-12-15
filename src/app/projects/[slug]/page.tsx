import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { latencyHistory, projectBySlug, recentCommits, type Project } from "@/lib/projects";
import { hostOf, monthYear, pct, requestNow, timeAgo } from "@/lib/format";
import { ButtonLink, ExternalLink, LanguageBar, LanguageLegend, LatencySpark, StackList, StatusDot, StatusText } from "@/components/bits";
import { Readme } from "@/components/readme";

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  await connection();
  const p = projectBySlug((await params).slug);
  return p ? { title: p.title, description: p.tagline } : { title: "Project not found" };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<div className="glass mt-16 h-96 rounded-panel" aria-busy />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  await connection();
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  const now = await requestNow();
  const commits = p.isPrivate ? [] : recentCommits(p.repo, 10);
  const history = p.liveUrl ? latencyHistory(p.repo, 60) : [];

  return (
    <article className="pt-12 sm:pt-16">
      <Link href="/#work" className="text-[14px] text-mist hover:text-ink">Back to all work</Link>

      <header className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
        <div>
          <p className="text-[14px] font-medium text-accent-text">{p.category}</p>
          <h1 className="mt-2 font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[0.95] tracking-[-0.035em]">{p.title}</h1>
          <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed text-body">{p.tagline}</p>
          <div className="mt-7 flex flex-wrap gap-2.5">
            {p.liveUrl && <ButtonLink href={p.liveUrl} primary>Open live site</ButtonLink>}
            {p.repoUrl ? <ButtonLink href={p.repoUrl}>View code on GitHub</ButtonLink> : <span className="glass-thin rounded-full px-4 py-2 text-[14px] text-fog">Source is private</span>}
          </div>
        </div>
        {p.liveUrl && <LiveCard p={p} history={history} now={now} />}
      </header>

      <dl className="glass surface-olive mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-panel sm:grid-cols-4">
        <Fact label="Commits" value={p.commitCount.toLocaleString("en-IN")} />
        <Fact label="Last commit" value={timeAgo(p.lastCommitAt, now)} />
        <Fact label="Started" value={monthYear(p.createdAt)} />
        <Fact label="Main language" value={p.language ?? "–"} />
      </dl>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {p.highlights.length > 0 && (
            <section aria-labelledby="hl-h" className="mb-12">
              <h2 id="hl-h" className="font-display text-2xl font-semibold tracking-tight">What it does well</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {p.highlights.map((h) => (
                  <li key={h} className="glass-thin rounded-tile p-5 text-[15px] leading-relaxed text-body">{h}</li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="readme-h">
            <h2 id="readme-h" className="font-display text-2xl font-semibold tracking-tight">From the README</h2>
            <div className="glass mt-5 rounded-panel p-6 sm:p-9">
              {p.readme ? (
                <Readme markdown={p.readme} repo={p.repo} />
              ) : (
                <p className="text-mist">
                  {p.isPrivate ? "This repository is private, so its README isn't published here." : "This repository doesn't have a README yet."}
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="grid content-start gap-5">
          <Panel title="Built with">
            {p.stack.length ? <StackList stack={p.stack} /> : <p className="text-[14px] text-fog">No dependencies detected.</p>}
          </Panel>
          {p.languages.length > 0 && (
            <Panel title="Languages">
              <LanguageBar languages={p.languages} height={8} />
              <div className="mt-4"><LanguageLegend languages={p.languages} /></div>
            </Panel>
          )}
          {commits.length > 0 && (
            <Panel title="Recent commits">
              <ol className="grid gap-3.5">
                {commits.map((c) => (
                  <li key={c.sha} className="grid gap-0.5">
                    <ExternalLink href={c.url ?? p.repoUrl!} className="line-clamp-2 text-[14px] text-ink hover:text-accent-text">{c.message}</ExternalLink>
                    <span className="tabular text-[12px] text-fog">{c.sha.slice(0, 7)}, {timeAgo(c.date, now)}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
          {p.topics.length > 0 && (
            <Panel title="Topics"><StackList stack={p.topics} /></Panel>
          )}
        </aside>
      </div>
    </article>
  );
}

function LiveCard({ p, history, now }: { p: Project; history: ReturnType<typeof latencyHistory>; now: number }) {
  const down = p.status.state === "down";
  return (
    <section aria-label="Live status" className={`glass surface-olive rounded-panel p-5 ${down ? "ring-1 ring-alarm/60" : ""}`}>
      <div className="flex items-center gap-2.5 rounded-full bg-shade/25 px-3.5 py-2 text-[13.5px]">
        <StatusDot state={p.status.state} />
        <ExternalLink href={p.liveUrl!} className="truncate text-mist hover:text-ink">{hostOf(p.liveUrl!)}</ExternalLink>
      </div>
      <p className="mt-4 text-[14px]"><StatusText status={p.status} /></p>
      <div className="mt-4"><LatencySpark points={history} /></div>
      <p className="tabular mt-3 text-[12.5px] text-fog">
        {p.status.checks} checks, {pct(p.status.uptime)} uptime. Last checked {timeAgo(p.status.checkedAt, now)}.
      </p>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface/40 px-6 py-5">
      <dt className="text-[13px] text-fog">{label}</dt>
      <dd className="tabular mt-1 font-display text-xl font-semibold tracking-tight">{value}</dd>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass rounded-panel p-5">
      <h2 className="mb-4 text-[14px] font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}
