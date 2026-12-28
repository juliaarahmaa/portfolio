"use client";
import { useState } from "react";
import type { Achievement } from "@/lib/types";
import { RoomIcon as Icon } from "./RoomIcon";
export function Achievements({ items }: { items: Achievement[] }) {
  const [index, setIndex] = useState(0);
  const current = items[index];
  return (
    <section className="honor" aria-label="Pencapaian">
      <div key={current.id} aria-live="polite">
        <span className="medallion" aria-hidden="true">
          <Icon
            name={
              current.variant === "award"
                ? "pencapaian"
                : current.variant === "paper"
                  ? "tentang"
                  : "pendidikan"
            }
          />
        </span>
        <h2>{current.title}</h2>
        <p>{current.meta}</p>
        <p>{current.description}</p>
      </div>
      <footer>
        <button
          onClick={() => setIndex((i) => (i + items.length - 1) % items.length)}
          aria-label="Pencapaian sebelumnya"
        >
          <Icon name="back" />
        </button>
        {index + 1} / {items.length}
        <button
          onClick={() => setIndex((i) => (i + 1) % items.length)}
          aria-label="Pencapaian berikutnya"
        >
          <Icon name="arrow" />
        </button>
      </footer>
    </section>
  );
}
