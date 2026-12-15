const LEVELS = [
  "color-mix(in srgb, var(--veil) 7%, transparent)",
  "color-mix(in srgb, var(--heat) 28%, transparent)",
  "color-mix(in srgb, var(--heat) 50%, transparent)",
  "color-mix(in srgb, var(--heat) 75%, transparent)",
  "var(--heat)",
];

export function ContributionGraph({ days }: { days: { date: string; count: number }[] }) {
  if (!days.length) return <p className="text-mist">The contribution graph appears after the first GitHub sync.</p>;

  const max = Math.max(...days.map((d) => d.count), 1);
  const level = (c: number) => (c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));
  const total = days.reduce((a, d) => a + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;

  // Columns are weeks starting on Sunday, matching GitHub.
  const firstDow = new Date(days[0].date + "T00:00:00Z").getUTCDay();
  const cells = [...Array(firstDow).fill(null), ...days] as ({ date: string; count: number } | null)[];
  const weeks: typeof cells[] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const months: { label: string; col: number }[] = [];
  weeks.forEach((w, col) => {
    const d = w.find(Boolean);
    if (!d) return;
    const m = new Date(d.date + "T00:00:00Z").toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
    if (months.at(-1)?.label !== m) months.push({ label: m, col });
  });

  const S = 12, G = 3;
  const width = weeks.length * (S + G);
  return (
    <figure>
      <div className="overflow-x-auto pb-2 [direction:rtl]">
        <svg className="[direction:ltr]" width={width} height={7 * (S + G) + 18} role="img" aria-label={`${total} contributions in the last year`}>
          {months.map((m) => (
            <text key={m.col} x={m.col * (S + G)} y={10} fontSize={10.5} style={{ fill: "var(--fog)" }}>{m.label}</text>
          ))}
          {weeks.map((w, x) =>
            w.map((d, y) =>
              d ? (
                <rect key={d.date} x={x * (S + G)} y={18 + y * (S + G)} width={S} height={S} rx={3} style={{ fill: LEVELS[level(d.count)] }}>
                  <title>{`${d.count} contribution${d.count === 1 ? "" : "s"} on ${new Date(d.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`}</title>
                </rect>
              ) : null,
            ),
          )}
        </svg>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px] text-mist">
        <span className="tabular">
          <strong className="font-semibold text-ink">{total.toLocaleString("en-IN")}</strong> contributions on{" "}
          <strong className="font-semibold text-ink">{active}</strong> days in the last year
        </span>
        <span className="flex items-center gap-1.5 text-fog">
          Less
          {LEVELS.map((c) => <span key={c} className="size-[11px] rounded-[3px]" style={{ background: c }} />)}
          More
        </span>
      </figcaption>
    </figure>
  );
}
