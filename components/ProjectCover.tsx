import Image from "next/image";
import type { ProjectPreview } from "@/lib/types";
export function ProjectCover({
  project,
  large = false,
}: {
  project: ProjectPreview;
  large?: boolean;
}) {
  if (!project.cover) return null;
  return (
    <div className={large ? "lead-photo" : "thumbnail"}>
      <Image
        fill
        unoptimized
        loading={large ? "eager" : "lazy"}
        src={large ? (project.gallery[0]?.src ?? project.cover) : project.cover}
        alt={project.gallery[0]?.alt ?? project.title}
      />
    </div>
  );
}
