import { journal } from "@/content/room";
import { site } from "@/lib/site";
import { About } from "@/components/About";
import { Achievements } from "@/components/Achievements";
import { Certifications } from "@/components/Certifications";
import { Resume } from "@/components/Resume";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Room } from "@/components/Room";
import "./room.css";
import "./desktop.css";
import "./profile.css";
import "./mac.css";
import "./studio.css";
import "./objects.css";
import "./notes.css";
import "./phone.css";
import { Skills } from "@/components/Skills";
import {
  getAchievements,
  getCertifications,
  getEducation,
  getExperience,
  getProjects,
  getSkillGroups,
} from "@/lib/content";

export default function Home() {
  const projects = getProjects();
  const experience = getExperience();
  const education = getEducation();
  const achievements = getAchievements();
  const skills = getSkillGroups();
  const certifications = getCertifications();

  return (
    <>
      <link rel="preload" href="/senja.webp" as="image" fetchPriority="high" />
      <link rel="preload" href="/calf.webp" as="image" />
      <link rel="preload" href="/wisuda.webp" as="image" />
      <link rel="preload" href="/paper-cup.webp" as="image" />
      <Room
        projects={projects}
        panels={{
          tentang: <About />,
          pengalaman: <Experience entries={experience} />,
          pendidikan: <Education entries={education} />,
          pencapaian: <Achievements items={achievements} />,
          skill: <Skills groups={skills} />,
          sertifikasi: <Certifications items={certifications} />,
          kontak: <Contact />,
          cv: <Resume />,
        }}
      />
      <noscript>
        <article className="offline container">
          <h2>{site.name}</h2>
          <strong>{site.role}</strong>
          {journal.paragraphs.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <h3>Karya</h3>
          <ul>
            {projects.map((item) => (
              <li key={item.slug}>
                <details>
                  <summary>{item.title}</summary>
                  <p>{item.summary}</p>
                </details>
              </li>
            ))}
          </ul>
          <a href={site.cvPath} className="link">
            CV Julia
          </a>
          <a className="link" href={site.linkedin}>
            LinkedIn
          </a>
          <a className="link" href={site.github} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a className="link" href={"mailto:" + site.email}>
            Email Julia
          </a>
        </article>
      </noscript>
    </>
  );
}
