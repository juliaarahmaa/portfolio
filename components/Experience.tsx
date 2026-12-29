import { employer, position } from "@/content/room";
import Image from "next/image";
import type { ExperienceEntry } from "@/lib/types";
import { getProjects } from "@/lib/content";
import { RelatedProjectsButton } from "./RelatedProjectsButton";
import { SmoothDetails } from "./SmoothDetails";

export function Experience({ entries }: { entries: ExperienceEntry[] }) {
  const projects = getProjects();
  const organizations = entries.map((entry) => {
    const project = projects.find((p) => p.organization === entry.organization && p.cover);
    const roles = entry.roles.map((role) => ({
      title: role.title,
      body: (
        <>
          <small>{role.period}</small>
          <ul>
            {role.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </>
      ),
    }));
    return {
      title: entry.organization,
      body: (
        <div className="pin">
          {project?.cover && (
            <a href={"/karya/" + project.slug} target="_blank" rel="noopener noreferrer">
              <Image width="320" height="320" unoptimized src={project.cover} alt={project.title} />
            </a>
          )}
          <div>
            <small>{entry.period}</small>
            <p>{entry.summary}</p>
            <SmoothDetails items={roles} />
            <RelatedProjectsButton category={entry.categories[0]} />
          </div>
        </div>
      ),
    };
  });
  return (
    <section className="board">
      <h2>Pengalaman</h2>
      <div className="employer">
        <Image unoptimized src="/kika.svg" width={72} height={72} alt="" />
        <p>
          <small>{position} · Saat ini</small>
          <strong>{employer}</strong>
        </p>
      </div>
      <SmoothDetails firstOpen items={organizations} />
    </section>
  );
}
