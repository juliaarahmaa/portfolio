import { SocialIcon } from "./SocialIcon";
import { site } from "@/lib/site";
import { journal } from "@/content/room";
import { Portrait } from "./Portrait";
import { DesktopIcon } from "./DesktopArt";

export function About() {
  return (
    <div className="about-page">
      <Portrait src="/julia.webp" alt="Julia memegang ijazah saat wisuda" width={563} />
      <h2>{site.name}</h2>
      <p>{site.location}</p>
      <nav className="contact-actions" aria-label="Hubungi Julia dan lihat karya">
        <a href={"mailto:" + site.email}>
          <i>
            <DesktopIcon name="mail" />
          </i>
          Email
        </a>
        <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
          <i>
            <SocialIcon site="linkedin" />
          </i>
          LinkedIn
        </a>
        <a href={site.github} target="_blank" rel="noopener noreferrer">
          <i>
            <SocialIcon site="github" />
          </i>
          GitHub
        </a>
        <a href="#karya">
          <i>
            <DesktopIcon name="folder" />
          </i>
          Karya
        </a>
        <a href="#cv">
          <i>
            <DesktopIcon name="document" />
          </i>
          CV
        </a>
      </nav>
      <article className="bio">
        <h3>{journal.title}</h3>
        {journal.paragraphs.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <a href="#pengalaman">
          Pengalaman <DesktopIcon name="right" />
        </a>
      </article>
    </div>
  );
}
