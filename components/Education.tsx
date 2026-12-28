import { RoomIcon } from "./RoomIcon";
import { Portrait } from "./Portrait";
import type { EducationEntry } from "@/lib/types";
export function Education({ entries }: { entries: EducationEntry[] }) {
  return (
    <section className="graduation">
      <figure>
        <Portrait src="/wisuda.webp" alt="Julia saat wisuda" width={666} />
      </figure>
      {entries.map((e) => (
        <div key={e.id}>
          <small>{e.period}</small>
          <h2>{e.degree}</h2>
          <p>{e.institution}</p>
          <strong>
            {e.predicate} · IPK {e.gpa}
          </strong>
          <p>{e.notes.slice(1).join(" ")}</p>
          <a className="link" href="#sertifikasi">
            Sertifikasi <RoomIcon name="arrow" />
          </a>
        </div>
      ))}
    </section>
  );
}
