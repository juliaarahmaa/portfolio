import type { ProjectPreview } from "@/lib/types";
import { ProjectCover } from "./ProjectCover";
export function ProjectCard({ project }: { project: ProjectPreview }) {
  return (
    <a className="print" href={"/karya/" + project.slug}>
      <ProjectCover project={project} />
      <span>{project.title}</span>
      <small>{project.organization}</small>
    </a>
  );
}
