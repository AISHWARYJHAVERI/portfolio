const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "3 days ago", "last month". Call only in request-time code (after connection()). */
export function timeAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return "never";
  const diff = (Date.parse(iso) - now) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  }
  return "just now";
}

export const monthYear = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { month: "short", year: "numeric" }) : "";

export const hostOf = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");

export const pct = (v: number | null) => (v === null ? "–" : `${(v * 100).toFixed(v === 1 ? 0 : 1)}%`);

/** GitHub's own language colours for the most common languages. */
export const LANG_COLOR: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  HTML: "#e34c26",
  CSS: "#663399",
  Kotlin: "#a97bff",
  "Jupyter Notebook": "#da5b0b",
  Python: "#3572a5",
  PLpgSQL: "#336790",
  Shell: "#89e051",
};

/** Marks the render as request-time and returns the current timestamp. */
export async function requestNow(): Promise<number> {
  const { connection } = await import("next/server");
  await connection();
  return Date.now();
}
