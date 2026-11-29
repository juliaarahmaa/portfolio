import type { ExperienceEntry } from "@/lib/types";
import { RelatedProjectsButton } from "./RelatedProjectsButton";
import { SectionHeading } from "./SectionHeading";
import { SmoothDetails } from "./SmoothDetails";

export function Experience({ entries }: { entries: ExperienceEntry[] }) {
  return (
    <section
      id="pengalaman"
      aria-labelledby="pengalaman-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="pengalaman-title" index="03" title="Pengalaman" />

      <ol className="mt-10 border-t-2 border-ink">
        {entries.map((entry, index) => (
          <li key={entry.id} className="border-b-2 border-ink">
            <SmoothDetails
              defaultOpen={index === 0}
              summary={
                <>
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink-soft sm:col-span-2">
                    {entry.period}
                  </span>
                  <span className="sm:col-span-4">
                    <span className="font-display text-xl font-extrabold uppercase leading-tight text-ink">
                      {entry.organization}
                    </span>
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft sm:col-span-4">
                    {entry.roles.map((role) => role.title).join(" / ")}
                  </span>
                </>
              }
            >
              <div aria-hidden="true" className="hidden sm:col-span-2 sm:block" />
              <div className="sm:col-span-7">
                <p className="text-sm leading-relaxed text-ink-soft">{entry.summary}</p>
                <div className="mt-4 space-y-4">
                  {entry.roles.map((role) => (
                    <div key={`${entry.id}-${role.title}`}>
                      <p className="font-display text-base font-extrabold uppercase leading-tight text-ink">
                        {role.title}{" "}
                        <span className="font-mono text-[9px] font-normal normal-case tracking-[0.1em] text-ink-soft">
                          / {role.period}
                        </span>
                      </p>
                      <ul className="mt-2 space-y-1 text-sm leading-relaxed text-ink-soft">
                        {role.points.map((point) => (
                          <li key={point} className="flex gap-2">
                            <span aria-hidden="true" className="text-purple-600">
                              +
                            </span>
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-3">
                <RelatedProjectsButton category={entry.categories[0]} />
              </div>
            </SmoothDetails>
          </li>
        ))}
      </ol>
    </section>
  );
}
