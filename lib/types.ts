export const categories = [
  "Campaign Sosial",
  "Edukasi",
  "Event & Komunitas",
  "Merchandise & Cetak",
  "Dokumentasi",
] as const;

export type Category = (typeof categories)[number];

export type Folder = Category | "Semua";
export const folders: Folder[] = ["Semua", ...categories];
export function folderLabel(folder: Folder) {
  return folder === "Semua" ? "Semua karya" : folder;
}
export type ProjectGalleryItem = {
  src: string;
  alt: string;
};

export type Project = {
  slug: string;
  title: string;
  organization: string;
  role: string;
  period: string;
  category: Category[];
  tools: string[];
  summary: string;
  responsibilities: string[];
  process?: string[];
  results: string[];
  gallery: ProjectGalleryItem[];
  cover?: string | null;
  featured: boolean;
  order: number;
};

export type ExperienceRole = {
  title: string;
  period: string;
  points: string[];
};

export type ExperienceEntry = {
  id: string;
  organization: string;
  period: string;
  summary: string;
  categories: Category[];
  roles: ExperienceRole[];
};

export type EducationEntry = {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  gpa: string;
  predicate: string;
  notes: string[];
};

export type Achievement = {
  id: string;
  title: string;
  meta: string;
  description: string;
  variant: "award" | "paper" | "laude";
};

export type SkillItem = {
  name: string;
  level?: string;
  icon?: string;
};

export type SkillGroup = {
  id: string;
  label: string;
  items: SkillItem[];
};

export type Certification = {
  id: string;
  title: string;
  issuer: string;
  year: string;
};

export function isCategory(value: string): value is Category {
  return (categories as readonly string[]).includes(value);
}

export type ProjectPreview = Pick<
  Project,
  "slug" | "title" | "organization" | "cover" | "category" | "gallery"
>;

export type FinderProject = ProjectPreview & Pick<Project, "period">;

export const views = ["Ikon", "Daftar", "Galeri"] as const;
export type FinderView = (typeof views)[number];
