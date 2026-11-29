import { About } from "@/components/About";
import { Achievements } from "@/components/Achievements";
import { Certifications } from "@/components/Certifications";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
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
      <Navbar />
      <main id="main">
        <div className="mx-auto w-full max-w-[1320px] border-x border-rule">
          <Hero />
          <About />
          <Projects projects={projects} />
          <Experience entries={experience} />
          <Education entries={education} />
          <Achievements items={achievements} />
          <Skills groups={skills} />
          <Certifications items={certifications} />
        </div>
        <Contact />
      </main>
      <Footer />
    </>
  );
}
