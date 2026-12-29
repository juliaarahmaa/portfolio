import Image from "next/image";
import { RoomIcon } from "./RoomIcon";
import { site } from "@/lib/site";
export function Contact() {
  return (
    <section className="contact-sheet">
      <Image unoptimized width={563} height={1000} src="/julia.webp" alt="Julia Rahma Utami" />
      <div>
        <h2>Kabari Julia</h2>
        <p>{site.location}</p>
        <nav aria-label="Kontak Julia">
          <a href={"mailto:" + site.email}>
            Email <RoomIcon name="arrow" />
          </a>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <RoomIcon name="arrow" />
          </a>
          <a href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub <RoomIcon name="arrow" />
          </a>
        </nav>
      </div>
    </section>
  );
}
