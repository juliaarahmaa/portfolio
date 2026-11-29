import type { SkillGroup } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";

export function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section
      id="skill"
      aria-labelledby="skill-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="skill-title" index="06" title="Skill & Tools" />

      <dl className="mt-10 border-t-2 border-ink">
        {groups.map((group, index) => (
          <div
            key={group.id}
            className={`grid gap-2 border-b-2 border-ink py-5 sm:grid-cols-12 ${
              index % 2 === 0 ? "bg-surface/60" : "bg-lavender-300/20"
            }`}
          >
            <dt className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft sm:col-span-2">
              {group.label}
            </dt>
            <dd className="sm:col-span-10">
              <ul className="flex flex-wrap gap-x-3 gap-y-2">
                {group.items.map((item, itemIndex) => (
                  <li key={item.name} className="inline-flex items-baseline gap-1.5 text-sm text-ink">
                    <span>{item.name}</span>
                    {item.level ? (
                      <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
                        [{item.level}]
                      </span>
                    ) : null}
                    {itemIndex < group.items.length - 1 ? (
                      <span aria-hidden="true" className="text-purple-600">
                        /
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
