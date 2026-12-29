import { useState } from "react";
import { Link } from "react-router";
import type { Project } from "@/shared/types";

const FILTERS = ["All", "AI & ML", "Full-stack", "Data science"] as const;
type Filter = (typeof FILTERS)[number];

/** The projects without a large card. */
export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const shown = projects.filter((p) => filter === "All" || p.category === filter);
  const filters = FILTERS.filter((f) => f === "All" || projects.some((p) => p.category === f));

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="mb-3 flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${
              filter === f ? "bg-[var(--olive,var(--accent))] text-[#f8eedb]" : "text-mist hover:bg-veil/8 hover:text-ink"
            }`}
          >
            {f}
          </button>
        ))}
      </div>
      <ul className="border-t border-veil/15">
        {shown.map((p) => (
          <li key={p.slug} className="border-b border-veil/15">
            <Link to={`/projects/${p.slug}`} className="group grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_auto] sm:items-baseline">
              <span className="font-display text-[1.25rem] font-semibold tracking-tight text-ink group-hover:text-accent-text">{p.title}</span>
              <span className="text-[15.5px] leading-relaxed text-mist">{p.tagline}</span>
              <span className="text-[13.5px] text-fog">{p.category}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
