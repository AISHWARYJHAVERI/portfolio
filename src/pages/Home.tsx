import { Link } from "react-router";
import { profile } from "@/content/profile";
import { useData } from "@/data";
import { mergeStack } from "@/shared/stack";
import type { Commit, Project } from "@/shared/types";
import { hostOf, timeAgo } from "@/lib/format";
import { useTitle } from "@/lib/use-title";
import { ButtonLink, ExternalLink, LanguageBar, StackList, StatusDot, StatusText } from "@/components/bits";
import { ContributionGraph } from "@/components/contribution-graph";
import { ProjectIndex, type IndexRow } from "@/components/project-index";
import { ContactLinks } from "@/components/contact-links";
import { ExperienceSection } from "@/components/experience";
import { resumeSkills } from "@/content/experience";

/** Technologies across all projects, with the projects that use each. */
function skills(projects: Project[]): { name: string; projects: { title: string; slug: string }[] }[] {
  const map = new Map<string, { title: string; slug: string }[]>();
  for (const p of projects) {
    for (const s of mergeStack(p.stack, p.languages.filter((l) => l.share > 0.05).map((l) => l.name))) {
      if (!map.has(s)) map.set(s, []);
      map.get(s)!.push({ title: p.title, slug: p.slug });
    }
  }
  return [...map.entries()]
    .map(([name, ps]) => ({ name, projects: ps }))
    .sort((a, b) => b.projects.length - a.projects.length || a.name.localeCompare(b.name));
}

/** Latest commits across all public projects. */
function latestActivity(projects: Project[], limit = 8): (Commit & { project: Project })[] {
  return projects
    .flatMap((p) => p.commits.map((c) => ({ ...c, project: p })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}

export function Home() {
  useTitle();
  const { projects, snapshot, now, liveState } = useData();

  if (!projects.length) return <EmptyState />;

  const live = projects.filter((p) => p.liveUrl);
  const featured = projects.filter((p) => p.featured !== null).slice(0, 5);
  const totalCommits = projects.reduce((a, p) => a + p.commitCount, 0);

  const rows: IndexRow[] = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    category: p.category,
    language: p.language,
    updated: timeAgo(p.lastCommitAt, now),
    updatedIso: p.lastCommitAt,
    state: p.liveUrl ? p.status.state : null,
    isPrivate: p.isPrivate,
  }));

  return (
    <>
      {/* Hero: who, and proof that the work is live right now. */}
      <section className="grid items-end gap-10 pb-20 pt-16 sm:pt-24 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
        <div>
          <h1 className="rise font-display text-[clamp(3.2rem,9vw,6.6rem)] font-bold leading-[0.92] tracking-[-0.035em]" style={{ "--i": 0 } as React.CSSProperties}>
            {profile.name.split(" ").map((part) => (
              <span key={part} className="block">{part}</span>
            ))}
          </h1>
          <p className="rise mt-6 font-display text-[clamp(1.25rem,2.4vw,1.6rem)] font-medium tracking-[-0.01em] text-accent-text" style={{ "--i": 1 } as React.CSSProperties}>
            {profile.title}
          </p>
          <p className="rise mt-5 max-w-[54ch] text-[17px] leading-relaxed text-mist" style={{ "--i": 2 } as React.CSSProperties}>
            {profile.intro}
          </p>
          <div className="rise mt-8 flex flex-wrap gap-2.5" style={{ "--i": 3 } as React.CSSProperties}>
            <ButtonLink href="#work" primary external={false}>See the work</ButtonLink>
            <ContactLinks />
          </div>
        </div>

        <LivePanel live={live} checkedAt={snapshot.sitesCheckedAt} liveState={liveState} totalCommits={totalCommits} projectCount={projects.length} now={now} />
      </section>

      <section id="work" aria-labelledby="work-h" className="pb-24">
        <SectionHead id="work-h" title="Selected work" note={`Synced from GitHub ${timeAgo(snapshot.githubSyncedAt, now)}`} />
        <div className="grid gap-5">
          {featured[0] && <FeaturedLarge p={featured[0]} now={now} />}
          <div className="grid gap-5 md:grid-cols-2">
            {featured.slice(1, 3).map((p) => <FeaturedCard key={p.slug} p={p} now={now} />)}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {featured.slice(3, 5).map((p) => <FeaturedCard key={p.slug} p={p} now={now} compact />)}
          </div>
        </div>

        <h3 className="mb-4 mt-16 font-display text-xl font-semibold tracking-tight">Every project</h3>
        <ProjectIndex rows={rows} />
      </section>

      <ExperienceSection now={now} />

      <SkillsSection projects={projects} />

      <section id="activity" aria-labelledby="activity-h" className="pb-24">
        <SectionHead id="activity-h" title="Activity" note="From the GitHub contribution calendar" />
        <div className="grid gap-5">
          <div className="glass min-w-0 rounded-panel p-6 sm:p-7">
            <ContributionGraph days={snapshot.contributions} />
          </div>
          <RecentCommits projects={projects} now={now} />
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-h" className="glass surface-olive rounded-panel px-6 py-12 sm:px-12 sm:py-16">
        <h2 id="contact-h" className="max-w-[18ch] font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
          Have something that should be live by next month?
        </h2>
        <p className="mt-4 max-w-[52ch] text-[17px] text-mist">
          I take products from idea to a deployed URL: frontend, backend, database, AI and hosting. Tell me what you’re building.
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <ContactLinks emphasise />
        </div>
      </section>
    </>
  );
}

function SectionHead({ id, title, note }: { id: string; title: string; note?: string }) {
  return (
    <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
      <h2 id={id} className="font-display text-[clamp(1.9rem,4vw,2.6rem)] font-bold tracking-[-0.03em]">{title}</h2>
      {note && <p className="text-[13.5px] text-fog">{note}</p>}
    </div>
  );
}

function LivePanel({ live, checkedAt, liveState, totalCommits, projectCount, now }: { live: Project[]; checkedAt: string | null; liveState: "checking" | "done" | "blocked"; totalCommits: number; projectCount: number; now: number }) {
  const up = live.filter((p) => p.status.state === "up").length;
  const allUp = up === live.length;
  return (
    <aside className="rise glass surface-olive rounded-panel p-2" style={{ "--i": 2 } as React.CSSProperties} aria-labelledby="live-h">
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <h2 id="live-h" className="font-display text-[17px] font-semibold tracking-tight">Live right now</h2>
        <Link to="/status" className={`tabular rounded-full px-2.5 py-1 text-[12.5px] font-medium ${allUp ? "bg-signal/12 text-signal" : "bg-alarm/15 text-alarm"}`}>
          {up} of {live.length} online
        </Link>
      </div>
      <ul className="grid gap-1">
        {live.map((p) => (
          <li key={p.slug}>
            <Link to={`/projects/${p.slug}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-[18px] px-4 py-3 transition-colors hover:bg-veil/6">
              <StatusDot state={p.status.state} />
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-medium text-ink">{p.title}</span>
                <span className="block truncate text-[12.5px] text-fog">{hostOf(p.liveUrl!)}</span>
              </span>
              <span className={`tabular text-right text-[13px] ${p.status.state === "down" ? "font-semibold text-alarm" : "text-mist"}`}>
                {p.status.state === "up" ? `${p.status.latencyMs} ms` : p.status.state === "down" ? "Offline" : "–"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="tabular border-t border-veil/6 px-4 pb-3 pt-3.5 text-[12.5px] text-fog">
        {projectCount} projects, {totalCommits.toLocaleString("en-IN")} commits.{" "}
        {liveState === "checking" ? "Checking each site from your browser…" : liveState === "done" ? "Checked from your browser just now." : `Your browser couldn’t reach them, so this is the last sync, ${timeAgo(checkedAt, now)}.`}
      </p>
    </aside>
  );
}

function ProjectMeta({ p, now }: { p: Project; now: number }) {
  return (
    <p className="tabular text-[13px] text-fog">
      {p.commitCount} commits, last {timeAgo(p.lastCommitAt, now)}
      {p.isPrivate && <span> (private repo)</span>}
    </p>
  );
}

function FeaturedLarge({ p, now }: { p: Project; now: number }) {
  return (
    <article className="glass surface-olive grid overflow-hidden rounded-panel lg:grid-cols-[1.1fr_1fr]">
      <div className="p-7 sm:p-10">
        <p className="text-[13px] font-medium text-accent-text">{p.category}</p>
        <h3 className="mt-2 font-display text-[clamp(2rem,4.4vw,3rem)] font-bold leading-none tracking-[-0.03em]">
          <Link to={`/projects/${p.slug}`} className="hover:text-accent-text">{p.title}</Link>
        </h3>
        <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-body">{p.tagline}</p>
        {p.highlights.length > 0 && (
          <ul className="mt-6 grid gap-2.5 text-[15px] text-mist">
            {p.highlights.map((h) => (
              <li key={h} className="flex gap-3"><span className="mt-[9px] h-px w-3 shrink-0 bg-accent-text/60" />{h}</li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <ButtonLink href={`/projects/${p.slug}`} primary external={false}>Read the case study</ButtonLink>
          {p.liveUrl && <ButtonLink href={p.liveUrl}>Open live site</ButtonLink>}
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 border-t border-veil/6 bg-shade/15 p-7 sm:p-10 lg:border-l lg:border-t-0">
        {p.liveUrl && (
          <div className="glass-thin rounded-tile p-4">
            <div className="flex items-center gap-2.5 rounded-full bg-shade/25 px-3.5 py-2 text-[13px]">
              <StatusDot state={p.status.state} />
              <span className="truncate text-mist">{hostOf(p.liveUrl)}</span>
            </div>
            <p className="mt-3 px-1 text-[13px]"><StatusText status={p.status} /></p>
          </div>
        )}
        <div>
          <h4 className="mb-3 text-[13px] font-medium text-mist">Built with</h4>
          <StackList stack={p.stack} />
        </div>
        <div className="grid gap-3">
          <LanguageBar languages={p.languages} />
          <ProjectMeta p={p} now={now} />
        </div>
      </div>
    </article>
  );
}

function FeaturedCard({ p, now, compact = false }: { p: Project; now: number; compact?: boolean }) {
  return (
    <article className={`glass group relative flex flex-col rounded-panel ${compact ? "p-6" : "p-7 sm:p-8"}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-accent-text">{p.category}</p>
        {p.liveUrl && (
          <span className="flex items-center gap-2 text-[12.5px] text-mist">
            <StatusDot state={p.status.state} />
            <span className="tabular">{p.status.state === "up" ? `${p.status.latencyMs} ms` : p.status.state === "down" ? "Offline" : ""}</span>
          </span>
        )}
      </div>
      <h3 className={`mt-2 font-display font-bold tracking-[-0.025em] ${compact ? "text-2xl" : "text-[2rem] leading-tight"}`}>
        <Link to={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:rounded-panel">{p.title}</Link>
      </h3>
      <p className="mt-3 max-w-[48ch] text-[15.5px] leading-relaxed text-mist">{p.tagline}</p>
      {!compact && p.highlights.length > 0 && (
        <ul className="mt-5 grid gap-2 text-[14.5px] text-mist">
          {p.highlights.slice(0, 3).map((h) => (
            <li key={h} className="flex gap-3"><span className="mt-[9px] h-px w-3 shrink-0 bg-accent-text/60" />{h}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto grid gap-4 pt-7">
        <StackList stack={p.stack} limit={compact ? 4 : 6} />
        <LanguageBar languages={p.languages} height={4} />
        <ProjectMeta p={p} now={now} />
      </div>
    </article>
  );
}

function SkillsSection({ projects }: { projects: Project[] }) {
  const list = skills(projects);
  const core = list.filter((s) => s.projects.length > 1);
  const also = list.filter((s) => s.projects.length === 1);
  const known = new Set(list.map((s) => s.name.toLowerCase()));
  const fromWork = resumeSkills.filter((s) => !known.has(s.toLowerCase()));
  const max = core[0]?.projects.length ?? 1;
  return (
    <section id="skills" aria-labelledby="skills-h" className="pb-24">
      <SectionHead id="skills-h" title="Skills" note="Counted from each repo’s dependencies and languages, plus my internships" />
      <div className="glass rounded-panel p-3 sm:p-4">
        <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {core.map((s) => (
            <li key={s.name} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1.5 border-b border-veil/5 px-3 py-3">
              <span className="text-[15px] font-medium text-ink">{s.name}</span>
              <span className="tabular text-[12.5px] text-fog">{s.projects.length} projects</span>
              <span className="col-span-2 h-[3px] overflow-hidden rounded-full bg-veil/5">
                <span className="block h-full rounded-full bg-accent-text/70" style={{ width: `${(s.projects.length / max) * 100}%` }} />
              </span>
              <span className="col-span-2 truncate text-[12.5px] text-fog">{s.projects.map((p) => p.title).join(", ")}</span>
            </li>
          ))}
        </ul>
        {also.length > 0 && (
          <div className="px-3 pb-2 pt-5">
            <h3 className="mb-3 text-[13px] font-medium text-mist">Also used in one project</h3>
            <ul className="flex flex-wrap gap-1.5">
              {also.map((s) => (
                <li key={s.name}>
                  <Link to={`/projects/${s.projects[0].slug}`} title={s.projects[0].title}
                    className="glass-thin block rounded-full px-2.5 py-1 text-[12.5px] text-body transition-colors hover:bg-veil/10">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {fromWork.length > 0 && (
          <div className="px-3 pb-2 pt-5">
            <h3 className="mb-3 text-[13px] font-medium text-mist">From internships and coursework</h3>
            <StackList stack={fromWork} />
          </div>
        )}
      </div>
    </section>
  );
}

function RecentCommits({ projects, now }: { projects: Project[]; now: number }) {
  const commits = latestActivity(projects, 8);
  return (
    <div className="glass rounded-panel p-6 sm:p-7">
      <h3 className="font-display text-[17px] font-semibold tracking-tight">Latest commits</h3>
      <ol className="mt-4 grid gap-x-10 gap-y-4 md:grid-cols-2">
        {commits.map((c) => (
          <li key={c.sha} className="grid gap-0.5">
            {c.url ? (
              <ExternalLink href={c.url} className="line-clamp-2 text-[14.5px] text-ink hover:text-accent-text">{c.message}</ExternalLink>
            ) : (
              <span className="line-clamp-2 text-[14.5px] text-ink">{c.message}</span>
            )}
            <span className="text-[12.5px] text-fog">
              <Link to={`/projects/${c.project.slug}`} className="text-mist hover:text-ink">{c.project.title}</Link>, {timeAgo(c.date, now)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function EmptyState() {
  return (
    <section className="glass mx-auto mt-24 max-w-xl rounded-panel p-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">No projects synced yet</h1>
      <p className="mt-3 text-mist">
        The database is empty. Run <code className="rounded bg-veil/10 px-1.5 py-0.5">npm run sync</code> in a terminal, or open the{" "}
        <Link to="/status" className="text-accent-text underline underline-offset-4">status page</Link> under <code className="rounded bg-veil/10 px-1.5 py-0.5">npm run dev</code> and press Sync now.
      </p>
    </section>
  );
}
