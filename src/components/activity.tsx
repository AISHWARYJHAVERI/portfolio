import { Link } from "react-router";
import { useData } from "@/data";
import { timeAgo } from "@/lib/format";
import { ExternalLink } from "./bits";
import { ContributionGraph } from "./contribution-graph";

/** GitHub calendar and latest public commits. Lives on /status, away from the case studies. */
export function Activity() {
  const { projects, snapshot, now } = useData();
  const commits = projects
    .flatMap((p) => p.commits.map((c) => ({ ...c, project: p })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
  return (
    <section id="activity" aria-labelledby="activity-h" className="mt-14">
      <h2 id="activity-h" className="mb-5 font-display text-2xl font-semibold tracking-tight">Coding activity</h2>
      <div className="grid gap-5">
        <div className="glass min-w-0 rounded-panel p-6 sm:p-7">
          <ContributionGraph days={snapshot.contributions} />
        </div>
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
      </div>
    </section>
  );
}
