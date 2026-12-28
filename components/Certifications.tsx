import Image from "next/image";
import { RoomIcon } from "./RoomIcon";
import { certificates } from "@/content/room";
import type { Certification } from "@/lib/types";
export function Certifications({ items }: { items: Certification[] }) {
  return (
    <section className="archive">
      <h2>Sertifikasi</h2>
      {items.map((item) => (
        <a key={item.id} href={certificates[item.id]} target="_blank" rel="noopener noreferrer">
          <Image
            src={"/sertifikat-" + item.id + ".webp"}
            width={item.id === "pemasaran-digital" ? 182 : 256}
            height={item.id === "pemasaran-digital" ? 256 : 145}
            alt=""
            unoptimized
          />
          <span>
            <strong>{item.title}</strong>
            <small>
              {item.issuer} · {item.year}
            </small>
          </span>
          <RoomIcon name="arrow" />
        </a>
      ))}
    </section>
  );
}
