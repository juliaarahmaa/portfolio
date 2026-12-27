import { certificates } from "@/content/room";
import type { Certification } from "@/lib/types";
export function Certifications({ items }: { items: Certification[] }) {
  return (
    <section className="archive">
      <h2>Sertifikasi</h2>
      {items.map((item) => (
        <a key={item.id} href={certificates[item.id]} target="_blank" rel="noopener noreferrer">
          <small>
            {item.issuer} · {item.year}
          </small>
          <span>{item.title} ↗</span>
        </a>
      ))}
    </section>
  );
}
