import { shortInternships } from "@/content/experience";

/** Short training internships, kept apart from the main roles in the Experience section. */
export function InternshipsSection() {
  return (
    <section id="internships" aria-labelledby="internships-h" className="pb-24">
      <h2 id="internships-h" className="font-display text-[clamp(2.2rem,5vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">Short internships</h2>
      <p className="mt-4 max-w-[64ch] text-[17px] text-mist">
        Training programmes I took in 2025 to learn each field, some side by side. My main roles are listed under Experience.
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {shortInternships.map((s) => (
          <li key={s.company} className="glass rounded-panel p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-[1.25rem] font-semibold leading-tight tracking-tight">{s.field}</h3>
              <p className="tabular text-[13px] text-mist">{s.when}</p>
            </div>
            <p className="mt-1.5 text-[15px] font-medium text-accent-text">
              {s.company}
              <span className="font-normal text-fog">, {s.title}</span>
              {s.certificate && <span className="ml-2 inline-block rounded-full bg-accent px-2 py-0.5 align-middle text-[11.5px] font-semibold text-on-accent">Certificate</span>}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-body">{s.detail}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
