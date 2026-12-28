import { RoomIcon } from "./RoomIcon";
import { site } from "@/lib/site";
export function Contact() {
  return (
    <section className="phone">
      <div className="dial" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ transform: "rotate(" + i * 32 + "deg) translateY(-365%)" }} />
        ))}
        <span>J</span>
      </div>
      <div>
        <h2>Kabari Julia</h2>
        <p>{site.location}</p>
        <a href={"mailto:" + site.email}>
          Email <RoomIcon name="arrow" />
        </a>
        <a
          href={
            "https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(site.whatsappMessage)
          }
          target="_blank"
          rel="noopener noreferrer"
        >
          WhatsApp <RoomIcon name="arrow" />
        </a>
      </div>
    </section>
  );
}
