"use client";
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
      <ul key={current} aria-live="polite">
        {groups[current].items.map((item) => (
          <li key={item.name}>
            {item.name} <small>{item.level}</small>
          </li>
        ))}
      </ul>
    </section>
  );
}
