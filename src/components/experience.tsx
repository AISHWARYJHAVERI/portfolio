import { awards, education, offGithubProjects, roles, shortInternships, type Role } from "@/content/experience";
import { StackList } from "./bits";

const month = (ym: string) =>
  new Date(`${ym}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function duration(r: Role, now: number): string {
  if (r.length) return r.length;
  const [sy, sm] = r.start.split("-").map(Number);
  const end = r.end ? r.end.split("-").map(Number) : [new Date(now).getUTCFullYear(), new Date(now).getUTCMonth() + 1];
  // Count both the start and end month, the way resumes do.
  const months = Math.max(1, (end[0] - sy) * 12 + (end[1] - sm) + 1);
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} yr`, m && `${m} mo`].filter(Boolean).join(" ");
}

export function ExperienceSection({ now }: { now: number }) {
  return (
    <section id="experience" aria-labelledby="experience-h" className="pb-24">
      <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="experience-h" className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">Experience</h2>
        <p className="text-[13.5px] text-fog">Junior AI Engineer, after internships in AI/ML, data science and .NET</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <ol className="glass rounded-panel p-6 sm:p-9">
          {roles.map((r, i) => {
            const current = r.end === null;
            return (
              <li key={`${r.company}-${r.start}`} className="relative grid grid-cols-[18px_1fr] gap-x-5">
                {/* Timeline rail: dot for each role, line down to the next one. */}
                <span aria-hidden className="relative flex justify-center">
                  <span className={`relative z-10 mt-[7px] size-3 rounded-full ${current ? "bg-accent pulse text-accent" : "border-2 border-accent-text/60 bg-surface"}`} />
                  {i < roles.length - 1 && <span className="absolute bottom-0 top-5 w-px bg-veil/15" />}
                </span>
                <div className={i < roles.length - 1 ? "pb-10" : ""}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-[1.35rem] font-semibold leading-tight tracking-tight">{r.title}</h3>
                    <p className="tabular text-[13.5px] text-mist">
                      {month(r.start)} to {current ? "now" : month(r.end!)}
                      <span className="text-fog">, {duration(r, now)}</span>
                    </p>
                  </div>
                  <p className="mt-1 text-[15px] font-medium text-accent-text">
                    {r.company}
                    <span className="font-normal text-fog">, {r.location}</span>
                    {current && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[11.5px] font-semibold text-on-accent">Current</span>}
                  </p>
                  {r.points.length > 0 && <ul className="mt-4 grid gap-2 text-[15px] leading-relaxed text-body">
                    {r.points.map((p) => (
                      <li key={p} className="flex gap-3"><span className="mt-[11px] h-px w-3 shrink-0 bg-accent-text/60" />{p}</li>
                    ))}
                  </ul>}
                  {r.skills.length > 0 && <div className="mt-4"><StackList stack={r.skills} /></div>}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="grid content-start gap-5">
          <section aria-labelledby="edu-h" className="glass surface-olive rounded-panel p-6">
            <h3 id="edu-h" className="text-[14px] font-semibold text-accent-text">Education</h3>
            <p className="mt-3 font-display text-xl font-semibold leading-snug tracking-tight">{education.degree}</p>
            <p className="mt-1.5 text-[14.5px] text-mist">
              {education.school}, {education.location}
            </p>
            <p className="tabular mt-1 text-[13.5px] text-fog">{education.years}</p>
          </section>

          <section aria-labelledby="awards-h" className="glass rounded-panel p-6">
            <h3 id="awards-h" className="text-[14px] font-semibold text-ink">Awards</h3>
            <ul className="mt-4 grid gap-3.5">
              {awards.map((a) => (
                <li key={a.title} className="grid grid-cols-[auto_1fr] items-start gap-3">
                  <span aria-hidden className="tabular mt-0.5 rounded-full bg-accent px-2 py-0.5 text-[12px] font-bold text-on-accent">1st</span>
                  <span>
                    <span className="block text-[15px] font-medium text-ink">{a.title}</span>
                    <span className="block text-[13px] text-fog">{a.by}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {offGithubProjects.map((p) => (
            <section key={p.title} aria-label={p.title} className="glass rounded-panel p-6">
              <p className="text-[13px] font-medium text-accent-text">Also built</p>
              <h3 className="mt-1.5 font-display text-xl font-semibold leading-snug tracking-tight">{p.title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-body">{p.summary}</p>
              <div className="mt-4"><StackList stack={p.stack} /></div>
            </section>
          ))}
        </div>
      </div>

      <section aria-labelledby="short-h" className="glass mt-5 rounded-panel p-6 sm:p-9">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h3 id="short-h" className="font-display text-[1.35rem] font-semibold leading-tight tracking-tight">Short internships</h3>
          <p className="text-[13.5px] text-fog">Training programmes in 2025, some taken side by side</p>
        </div>
        <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
          {shortInternships.map((s) => (
            <li key={s.company} className="border-t border-veil/15 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
                <h4 className="text-[15.5px] font-semibold text-ink">{s.title}</h4>
                <p className="tabular text-[13px] text-mist">{s.when}</p>
              </div>
              <p className="mt-0.5 text-[14.5px] font-medium text-accent-text">
                {s.company}
                {s.certificate && <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[11.5px] font-semibold text-on-accent">Certificate</span>}
              </p>
              {s.detail && <p className="mt-1.5 text-[14.5px] leading-relaxed text-body">{s.detail}</p>}
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
