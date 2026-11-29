import type { Achievement } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";

const tones = ["bg-pink-200/50", "bg-surface", "bg-lavender-300/50"];

export function Achievements({ items }: { items: Achievement[] }) {
  return (
    <section
      id="pencapaian"
      aria-labelledby="pencapaian-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="pencapaian-title" index="05" title="Pencapaian" />

      <ol className="mt-10 grid border-2 border-ink md:grid-cols-3">
        {items.map((item, index) => (
          <li
            key={item.id}
            className={`p-6 ${tones[index % tones.length]} ${
              index !== 0 ? "border-t-2 border-ink md:border-l-2 md:border-t-0" : ""
            }`}
          >
            <p className="font-display text-3xl font-extrabold leading-none text-ink">
              0{index + 1}
            </p>
            <h3 className="mt-4 font-display text-xl font-extrabold uppercase leading-tight text-ink">
              {item.title}
            </h3>
            <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
              {item.meta}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
