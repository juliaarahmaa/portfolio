import { About } from "@/components/About";
import { Achievements } from "@/components/Achievements";
import { Certifications } from "@/components/Certifications";
import { Resume } from "@/components/Resume";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Room } from "@/components/Room";
import "./room.css";
import { Projects } from "@/components/Projects";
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
      <link
        rel="preload"
        as="image"
        href="/atelier.webp"
        media="(aspect-ratio > 9/10)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/atelier-phone.avif"
        type="image/avif"
        media="(max-width:600px) and (max-aspect-ratio:9/10)"
        fetchPriority="high"
      />
      <link rel="preload" href="/senja.webp" as="image" fetchPriority="high" />
      <Room
        panels={{
          tentang: <About />,
          karya: (
            <Projects
              projects={projects.map(({ slug, title, organization, cover, category, gallery }) => ({
                slug,
                title,
                organization,
                cover,
                category,
                gallery: gallery.slice(0, 1),
              }))}
            />
          ),
          pengalaman: <Experience entries={experience} />,
          pendidikan: <Education entries={education} />,
          pencapaian: <Achievements items={achievements} />,
          skill: <Skills groups={skills} />,
          sertifikasi: <Certifications items={certifications} />,
          kontak: <Contact />,
          cv: <Resume />,
        }}
      />
    </>
  );
}
