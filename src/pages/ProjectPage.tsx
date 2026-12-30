import { lazy, Suspense, useState } from "react";
import { Link, useParams } from "react-router";
import { ButtonLink, StackList } from "@/components/bits";
import { Screenshot } from "@/components/screenshot";
import { caseStudies } from "@/content/case-studies";
import { useData } from "@/data";
import { hostOf, monthYear } from "@/lib/format";
import { useTitle } from "@/lib/use-title";
import { NotFound } from "./NotFound";

// The Markdown renderer is most of the app's JavaScript, so it loads only when the notes are opened.
const Readme = lazy(() => import("@/components/readme").then((m) => ({ default: m.Readme })));

export function ProjectPage() {
  const { slug } = useParams();
  const { projects } = useData();
  const [notes, setNotes] = useState<string | null>(null);
  const p = projects.find((x) => x.slug === slug);
  useTitle(p ? p.title : "Project not found");
  if (!p) return <NotFound />;
  const c = caseStudies[p.slug];
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  return (
    <article className="pt-28 sm:pt-32">
      <Link to="/#work" className="text-[14.5px] text-mist hover:text-ink">Back to all work</Link>

      <header className="mt-7 max-w-[820px]">
        <h1 className="font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[0.95] tracking-[-0.035em]">{p.title}</h1>
        <p className="mt-5 max-w-[46ch] text-[20px] leading-snug text-body">{p.tagline}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          {p.liveUrl && <ButtonLink href={p.liveUrl} primary>Try it live</ButtonLink>}
          {p.repoUrl && p.slug !== "ellynt-ai-qc-check" && <ButtonLink href={p.repoUrl}>View the code</ButtonLink>}
        </div>
      </header>

      {c?.image && <Screenshot src={c.image} title={p.title} host={p.liveUrl ? hostOf(p.liveUrl) : undefined} eager className="mt-12" />}

      {c && (
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {([["The problem", c.problem], ["What I built", c.built], ["The result", c.result]] as const).map(([k, v]) => (
            <section key={k} className="border-t-2 border-accent pt-5">
              <h2 className="font-display text-xl font-semibold tracking-tight">{k}</h2>
              <p className="mt-3 text-[16.5px] leading-relaxed text-body">{v}</p>
            </section>
          ))}
        </div>
      )}

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          {p.highlights.length > 0 ? (
            <section aria-labelledby="hl-h">
              <h2 id="hl-h" className="font-display text-2xl font-semibold tracking-tight">How it works</h2>
              <ul className="mt-4 border-t border-veil/15">
                {p.highlights.map((h) => (
                  <li key={h} className="border-b border-veil/15 py-4 text-[16px] leading-relaxed text-body">{h}</li>
                ))}
              </ul>
            </section>
          ) : (
            !c && p.description && <p className="max-w-[60ch] text-[17px] leading-relaxed text-body">{p.description}</p>
          )}
        </div>
        <aside className="surface-olive glass h-fit rounded-panel p-7">
          <dl className="grid gap-5">
            <div>
              <dt className="text-[13.5px] text-fog">Type</dt>
              <dd className="mt-1 text-[16px] font-medium text-ink">{p.category}</dd>
            </div>
            {p.createdAt && (
              <div>
                <dt className="text-[13.5px] text-fog">Started</dt>
                <dd className="mt-1 text-[16px] font-medium text-ink">{monthYear(p.createdAt)}</dd>
              </div>
            )}
            {p.stack.length > 0 && (
              <div>
                <dt className="mb-2 text-[13.5px] text-fog">Built with</dt>
                <dd><StackList stack={p.stack} /></dd>
              </div>
            )}
          </dl>
        </aside>
      </div>

      {p.readme && p.slug !== "ellynt-ai-qc-check" && (
        <details key={p.slug} className="mt-14" onToggle={(e) => e.currentTarget.open && setNotes(p.slug)}>
          <summary className="w-fit cursor-pointer rounded-full text-[15.5px] font-medium text-accent-text">Technical notes</summary>
          <div className="glass mt-5 rounded-panel p-6 sm:p-9">
            {notes === p.slug && (
              <Suspense fallback={<p className="text-fog">Loading the notes…</p>}><Readme markdown={p.readme} repo={p.repo} /></Suspense>
            )}
          </div>
        </details>
      )}

      {next !== p && (
        <Link to={`/projects/${next.slug}`} className="group mt-20 block border-t border-veil/15 pt-8">
          <span className="text-[14.5px] text-mist">Next project</span>
          <span className="mt-1 block font-display text-[clamp(1.8rem,4vw,2.8rem)] font-bold tracking-[-0.03em] group-hover:text-accent-text">{next.title}</span>
        </Link>
      )}
    </article>
  );
}
