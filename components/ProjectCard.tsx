import Link from "next/link";
import type { Project } from "@/lib/types";
import { Chip } from "./Chip";
import { ProjectCover } from "./ProjectCover";

export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  return (
    <Link href={`/karya/${project.slug}`} className="group grid gap-8 md:grid-cols-12 md:items-end">
      <div className="md:col-span-7">
        <div className="shadow-hard transition duration-150 ease-snap group-hover:translate-x-1 group-hover:translate-y-1 group-hover:shadow-none">
          <ProjectCover project={project} large />
        </div>
      </div>
      <div className="md:col-span-4 md:col-start-9">
        <p className="meta-label">Pilihan / {String(index).padStart(2, "0")}</p>
        <h3 className="mt-3 font-display text-3xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] text-ink group-hover:text-purple-600 sm:text-4xl">
          {project.title}
        </h3>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft">
          {project.organization}
        </p>
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft">
          {project.period}
        </p>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">{project.summary}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {project.category.map((category) => (
            <Chip key={category}>{category}</Chip>
          ))}
        </div>
        <span className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink">
          Buka studi kasus{" "}
          <span
            aria-hidden="true"
            className="transition-transform duration-150 group-hover:translate-x-1"
          >
            ↗
          </span>
        </span>
      </div>
    </Link>
  );
}

export function ProjectRow({ project, index }: { project: Project; index: number }) {
  return (
    <Link
      href={`/karya/${project.slug}`}
      className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-4 border-b-2 border-ink py-5 transition-colors duration-[120ms] hover:bg-ink sm:grid-cols-[3rem_1fr_12rem_auto]"
    >
      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink-soft group-hover:text-paper/70">
        {String(index).padStart(2, "0")}
      </span>
      <span>
        <span className="block font-display text-xl font-extrabold uppercase leading-tight text-ink group-hover:text-paper sm:text-2xl">
          {project.title}
        </span>
        <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-ink-soft group-hover:text-paper/70">
          {project.organization}
        </span>
      </span>
      <span className="hidden font-mono text-[9px] uppercase tracking-[0.12em] text-ink-soft group-hover:text-paper/70 sm:block">
        {project.category[0]} / {project.period}
      </span>
      <span
        aria-hidden="true"
        className="font-mono text-sm text-ink-soft transition-transform duration-150 group-hover:translate-x-1 group-hover:text-pink-200"
      >
        ↗
      </span>
    </Link>
  );
}
