"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LANG_COLOR } from "@/lib/format";

export type IndexRow = {
  slug: string;
  title: string;
  tagline: string;
  category: string;
  language: string | null;
  updated: string;
  updatedIso: string | null;
  state: "up" | "down" | "unknown" | null;
  isPrivate: boolean;
};

const FILTERS = ["All", "AI & ML", "Full-stack", "Data science", "Live sites"] as const;
type Filter = (typeof FILTERS)[number];

const STATE = {
  up: { cls: "text-signal", label: "Live" },
  down: { cls: "text-alarm font-semibold", label: "Offline" },
  unknown: { cls: "text-fog", label: "Not checked" },
};

export function ProjectIndex({ rows }: { rows: IndexRow[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<"featured" | "recent">("featured");

  const shown = useMemo(() => {
    const list = rows.filter((r) =>
      filter === "All" ? true : filter === "Live sites" ? r.state !== null : r.category === filter,
    );
    return sort === "recent" ? [...list].sort((a, b) => (b.updatedIso ?? "").localeCompare(a.updatedIso ?? "")) : list;
  }, [rows, filter, sort]);

  const count = (f: Filter) =>
    rows.filter((r) => (f === "All" ? true : f === "Live sites" ? r.state !== null : r.category === f)).length;

  return (
    <div className="glass rounded-panel p-2">
      <div className="flex flex-wrap items-center justify-between gap-3 p-2">
        <div role="tablist" aria-label="Filter projects" className="flex flex-wrap gap-1 rounded-full bg-black/20 p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition ${
                filter === f ? "bg-white/14 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]" : "text-mist hover:text-ink"
              }`}
            >
              {f} <span className="tabular text-fog">{count(f)}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 pr-2 text-[13px] text-mist">
          Sort
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as "featured" | "recent")}
            className="rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-ink"
          >
            <option value="featured">Featured first</option>
            <option value="recent">Recently updated</option>
          </select>
        </label>
      </div>

      <ul className="mt-1">
        {shown.map((r) => (
          <li key={r.slug}>
            <Link
              href={`/projects/${r.slug}`}
              className="grid grid-cols-1 gap-x-6 gap-y-1 rounded-[20px] px-4 py-4 transition-colors hover:bg-white/6 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,2fr)_9rem_7rem] sm:items-center"
            >
              <span className="font-display text-[17px] font-semibold tracking-tight text-ink">
                {r.title}
                {r.isPrivate && <span className="ml-2 align-middle text-[11.5px] font-normal text-fog">private</span>}
              </span>
              <span className="truncate text-[14.5px] text-mist">{r.tagline}</span>
              <span className="flex items-center gap-2 text-[13px] text-mist">
                {r.language && (
                  <>
                    <span className="size-2 rounded-full" style={{ background: LANG_COLOR[r.language] ?? "#8a99a8" }} />
                    {r.language}
                  </>
                )}
              </span>
              <span className="flex items-center justify-between gap-3 text-[13px] sm:flex-col sm:items-end sm:gap-0">
                {r.state ? <span className={STATE[r.state].cls}>{STATE[r.state].label}</span> : <span className="text-fog">Code only</span>}
                <span className="text-fog">{r.updated}</span>
              </span>
            </Link>
          </li>
        ))}
        {shown.length === 0 && <li className="px-4 py-8 text-mist">No projects in this group yet.</li>}
      </ul>
    </div>
  );
}
