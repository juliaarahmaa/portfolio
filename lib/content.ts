import fs from "node:fs";
import path from "node:path";
import type {
  Achievement,
  Certification,
  EducationEntry,
  ExperienceEntry,
  Project,
  SkillGroup,
} from "./types";

const contentRoot = path.join(process.cwd(), "content");

function readContent<T>(relativePath: string): T {
  const file = path.join(contentRoot, relativePath);
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export function getProjects(): Project[] {
  const directory = path.join(contentRoot, "projects");
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".json"))
    .map((file) => readContent<Project>(path.join("projects", file)))
    .sort((a, b) => a.order - b.order);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug);
}

export function getRelatedProjects(project: Project, limit = 3): Project[] {
  return getProjects()
    .filter((item) => item.slug !== project.slug)
    .sort((a, b) => {
      const aShared = a.category.filter((category) => project.category.includes(category)).length;
      const bShared = b.category.filter((category) => project.category.includes(category)).length;
      if (aShared !== bShared) return bShared - aShared;
      return a.order - b.order;
    })
    .slice(0, limit);
}

export function getExperience(): ExperienceEntry[] {
  return readContent<ExperienceEntry[]>("experience.json");
}

export function getEducation(): EducationEntry[] {
  return readContent<EducationEntry[]>("education.json");
}

export function getAchievements(): Achievement[] {
  return readContent<Achievement[]>("achievements.json");
}

export function getSkillGroups(): SkillGroup[] {
  return readContent<SkillGroup[]>("skills.json");
}

export function getCertifications(): Certification[] {
  return readContent<Certification[]>("certifications.json");
}
