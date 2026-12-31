import { Link } from "react-router";
import { ContactLinks } from "@/components/contact-links";
import { ButtonLink } from "@/components/bits";
import { ExperienceSection } from "@/components/experience";
import { InternshipsSection } from "@/components/internships";
import { Lamp } from "@/components/lamp";
import { ProjectIndex } from "@/components/project-index";
import { Screenshot } from "@/components/screenshot";
import { SkillsSection } from "@/components/skills-section";
import { caseStudies } from "@/content/case-studies";
import { profile } from "@/content/profile";
import { useData } from "@/data";
import { hostOf } from "@/lib/format";
import { useTitle } from "@/lib/use-title";
import type { Project } from "@/shared/types";

const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

export function Home() {
  useTitle();
  const { projects, now } = useData();
  if (!projects.length) return <EmptyState />;

  const featured = projects.filter((p) => p.featured !== null && caseStudies[p.slug]?.image).slice(0, 5);
  const rest = projects.filter((p) => !featured.includes(p));

  return (
    <>
      <section className="relative grid items-center gap-14 pb-24 pt-28 sm:pt-36 lg:min-h-[min(100svh,860px)] lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div>
          <h1 className="rise font-display text-[clamp(3.2rem,8.4vw,6.4rem)] font-bold leading-[0.92] tracking-[-0.035em]" style={delay(0)}>
            {profile.name.split(" ").map((part) => (
              <span key={part} className="block">{part}</span>
            ))}
          </h1>
          <p className="rise mt-6 font-display text-[clamp(1.35rem,2.6vw,1.8rem)] font-semibold tracking-[-0.015em] text-accent-text" style={delay(1)}>
            {profile.title}
          </p>
          <p className="rise mt-5 max-w-[50ch] text-[17.5px] leading-relaxed text-mist" style={delay(2)}>
            {profile.intro}
          </p>
          <div className="rise mt-8 flex flex-wrap gap-2.5" style={delay(3)}>
            <ButtonLink href="#work" primary external={false}>See my work</ButtonLink>
            <ContactLinks />
          </div>
        </div>
        <HeroShots projects={featured} />
        <Lamp className="right-0 w-[74px] sm:right-6 sm:w-[96px] lg:left-[52.5%] lg:right-auto lg:w-[108px]" />
      </section>

      <section id="work" aria-labelledby="work-h" className="pb-28">
        <h2 id="work-h" className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">Selected work</h2>
        <p className="mt-4 max-w-[64ch] text-[17px] text-mist">What each product had to solve, what I made, and what it does now.</p>
        <div className="mt-12 grid gap-16 lg:gap-24">
          {featured.map((p, i) => <CaseStudyRow key={p.slug} p={p} flip={i % 2 === 1} />)}
        </div>

        {rest.length > 0 && (
          <div className="mt-24">
            <h3 className="mb-5 font-display text-2xl font-semibold tracking-tight">More projects</h3>
            <ProjectIndex projects={rest} />
          </div>
        )}
      </section>

      <ExperienceSection now={now} />
      <InternshipsSection />
      <SkillsSection projects={projects} />

      <section id="contact" aria-labelledby="contact-h" className="glass surface-olive rounded-panel px-6 py-12 sm:px-12 sm:py-16">
        <h2 id="contact-h" className="max-w-[16ch] font-display text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
          Have an idea that needs building?
        </h2>
        <p className="mt-4 max-w-[52ch] text-[17px] text-mist">
          I can take it from a rough idea to something people can use: the model, the app, the database and the launch.
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <ContactLinks emphasise />
        </div>
      </section>
    </>
  );
}

/** Two real products, overlapped. */
function HeroShots({ projects }: { projects: Project[] }) {
  const [front, , , back] = projects;
  if (!front) return null;
  return (
    <div className="rise relative lg:-mr-6" style={delay(2)}>
      {back && (
        <Link to={`/projects/${back.slug}`} aria-label={back.title} className="hero-shot ml-auto block w-[78%]">
          <Screenshot src={caseStudies[back.slug].image!} title={back.title} eager />
        </Link>
      )}
      <Link to={`/projects/${front.slug}`} aria-label={front.title} className={`hero-shot relative block w-[84%] ${back ? "-mt-[26%]" : ""}`}>
        <Screenshot src={caseStudies[front.slug].image!} title={front.title} host={front.liveUrl ? hostOf(front.liveUrl) : undefined} eager />
      </Link>
    </div>
  );
}

function CaseStudyRow({ p, flip }: { p: Project; flip: boolean }) {
  const c = caseStudies[p.slug];
  return (
    <article className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-2 lg:gap-14">
      <Link to={`/projects/${p.slug}`} tabIndex={-1} aria-hidden className={`hero-shot block ${flip ? "lg:order-2" : ""}`}>
        <Screenshot src={c.image!} title={p.title} host={p.liveUrl ? hostOf(p.liveUrl) : undefined} />
      </Link>
      <div>
        <h3 className="font-display text-[clamp(1.9rem,3.6vw,2.7rem)] font-bold leading-[1.02] tracking-[-0.03em]">
          <Link to={`/projects/${p.slug}`} className="hover:text-accent-text">{p.title}</Link>
        </h3>
        <p className="mt-3 max-w-[46ch] text-[18px] leading-snug text-body">{p.tagline}</p>
        <Story c={c} className="mt-6" />
        <div className="mt-7 flex flex-wrap gap-2.5">
          {p.liveUrl && <ButtonLink href={p.liveUrl} primary>Try it live</ButtonLink>}
          <ButtonLink href={`/projects/${p.slug}`} external={false}>Read more</ButtonLink>
        </div>
      </div>
    </article>
  );
}

function Story({ c, className = "" }: { c: { problem: string; built: string; result: string }; className?: string }) {
  return (
    <dl className={`grid gap-4 text-[15.5px] leading-relaxed ${className}`}>
      {([["Problem", c.problem], ["What I built", c.built], ["Result", c.result]] as const).map(([k, v]) => (
        <div key={k} className="grid gap-0.5 sm:grid-cols-[6.5rem_1fr] sm:gap-4">
          <dt className="font-semibold text-accent-text">{k}</dt>
          <dd className="text-mist">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function EmptyState() {
  return (
    <section className="glass mx-auto mt-32 max-w-xl rounded-panel p-10">
      <h1 className="font-display text-3xl font-bold tracking-tight">No projects synced yet</h1>
      <p className="mt-3 text-mist">
        The database is empty. Run <code className="rounded bg-veil/10 px-1.5 py-0.5">npm run sync</code> in a terminal, or open the{" "}
        <Link to="/status" className="text-accent-text underline underline-offset-4">status page</Link> under <code className="rounded bg-veil/10 px-1.5 py-0.5">npm run dev</code> and press Sync now.
      </p>
    </section>
  );
}
