import { useState } from "react";
import { Link } from "react-router";
import { SKILL_GROUPS, skills, type Skill, type SkillGroup } from "@/content/skills";
import type { Project } from "@/shared/types";
import { SkillGlobe } from "./skill-globe";

function usedIn(s: Skill, projects: Project[]): Project[] {
  const names = new Set([s.name, ...(s.also ?? [])]);
  return projects.filter((p) => p.stack.some((x) => names.has(x)) || p.languages.some((l) => l.share > 0.05 && names.has(l.name)));
}

export function SkillsSection({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [group, setGroup] = useState<SkillGroup | null>(null);
  const skill = skills.find((s) => s.name === selected) ?? null;
  const where = skill ? usedIn(skill, projects).slice(0, 5) : [];

  const pickGroup = (g: SkillGroup | null) => {
    setGroup(g);
    setSelected(null);
  };

  return (
    <section id="skills" aria-labelledby="skills-h" className="pb-24">
      <div className="glass surface-olive grid overflow-hidden rounded-panel lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div className="flex flex-col p-7 sm:p-10 lg:py-14 lg:pr-4">
          <h2 id="skills-h" className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">Skills</h2>
          <p className="mt-4 max-w-[40ch] text-[16px] leading-relaxed text-mist">
            From training a model to shipping the app around it.
          </p>

          <div role="group" aria-label="Filter skills" className="mt-7 flex flex-wrap gap-1.5">
            {[null, ...SKILL_GROUPS].map((g) => (
              <button
                key={g ?? "all"}
                type="button"
                aria-pressed={group === g}
                onClick={() => pickGroup(g)}
                className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
                  group === g ? "bg-accent text-on-accent" : "bg-veil/8 text-body hover:bg-veil/15"
                }`}
              >
                {g ?? "All"}
              </button>
            ))}
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1">
            {skills.filter((s) => !group || s.group === group).map((s) => (
              <li key={s.name}>
                <button
                  type="button"
                  aria-pressed={selected === s.name}
                  onClick={() => setSelected(selected === s.name ? null : s.name)}
                  className={`py-1 text-[15px] underline-offset-[6px] transition-colors ${
                    selected === s.name ? "font-semibold text-accent-text underline" : "text-mist hover:text-ink"
                  }`}
                >
                  {s.name}
                </button>
              </li>
            ))}
          </ul>

          <div aria-live="polite" className="mt-auto min-h-[104px] pt-6 lg:min-h-[116px] lg:pt-8">
            {!skill && <p className="text-[15px] text-mist">Spin the globe, or pick a skill to see where I used it.</p>}
            {skill && (
              <>
                <h3 className="font-display text-xl font-semibold tracking-tight">{skill.name}</h3>
                {where.length > 0 ? (
                  <p className="mt-1.5 text-[15px] leading-relaxed text-mist">
                    Used in{" "}
                    {where.map((p, i) => (
                      <span key={p.slug}>
                        {i > 0 && (i === where.length - 1 ? " and " : ", ")}
                        <Link to={`/projects/${p.slug}`} className="text-ink underline decoration-accent/60 underline-offset-4 hover:text-accent-text">{p.title}</Link>
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[15px] text-mist">{skill.from ?? "Used in internships and coursework"}</p>
                )}
              </>
            )}
          </div>
        </div>
        <SkillGlobe selected={selected} group={group} onSelect={setSelected} />
      </div>
    </section>
  );
}
