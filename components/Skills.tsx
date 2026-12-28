"use client";
import Image from "next/image";
import { useState } from "react";
import type { SkillGroup } from "@/lib/types";
export function Skills({ groups }: { groups: SkillGroup[] }) {
  const [current, select] = useState(0);
  return (
    <section className="swatches">
      <h2>Keahlian</h2>
      <div>
        {groups.map((g, i) => (
          <button aria-pressed={current === i} key={g.id} onClick={() => select(i)}>
            <i />
            {g.label}
          </button>
        ))}
      </div>
      <ul
        className={groups[current].id === "software" ? "apps" : undefined}
        key={current}
        aria-live="polite"
      >
        {groups[current].items.map((item) => (
          <li key={item.name}>
            {item.icon ? (
              <Image
                unoptimized
                src={item.icon}
                width={64}
                height={64}
                alt={[item.name, item.level].filter(Boolean).join(", ")}
              />
            ) : (
              <>
                {item.name} <small>{item.level}</small>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
