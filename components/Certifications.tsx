import type { Certification } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";

export function Certifications({ items }: { items: Certification[] }) {
  return (
    <section
      id="sertifikasi"
      aria-labelledby="sertifikasi-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="sertifikasi-title" index="07" title="Sertifikasi" />

      <ol className="mt-10 border-t-2 border-ink">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid gap-2 border-b-2 border-ink py-4 transition-colors duration-[120ms] hover:bg-pink-200/20 sm:grid-cols-12"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft sm:col-span-1">
              {item.year}
            </span>
            <span className="font-display text-lg font-extrabold uppercase leading-tight text-ink sm:col-span-6">
              {item.title}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft sm:col-span-5">
              {item.issuer}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
