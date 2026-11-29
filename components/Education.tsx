import type { EducationEntry } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";

export function Education({ entries }: { entries: EducationEntry[] }) {
  return (
    <section
      id="pendidikan"
      aria-labelledby="pendidikan-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="pendidikan-title" index="04" title="Pendidikan" />

      {entries.map((entry) => (
        <div key={entry.id} className="mt-10 grid gap-8 md:grid-cols-12 md:items-start">
          <div className="md:col-span-7">
            <p className="meta-label">{entry.period}</p>
            <h3 className="mt-2 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-ink sm:text-4xl">
              {entry.degree}
            </h3>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
              {entry.institution} / {entry.location}
            </p>
            <ul className="mt-6 space-y-2 border-t-2 border-ink pt-4 text-sm leading-relaxed text-ink-soft">
              {entry.notes.map((note) => (
                <li key={note} className="flex gap-2">
                  <span aria-hidden="true" className="text-purple-600">
                    +
                  </span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 md:col-start-9">
            <div className="border-2 border-ink bg-pink-200 p-6 shadow-hard">
              <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink">
                IPK / Predikat
              </p>
              <p className="mt-2 font-display text-6xl font-extrabold leading-none text-ink">
                {entry.gpa}
              </p>
              <p className="mt-3 border-t border-ink/30 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink">
                {entry.predicate}
              </p>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
