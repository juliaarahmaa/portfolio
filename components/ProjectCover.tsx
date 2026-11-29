import type { Category, Project } from "@/lib/types";

const tones: Record<Category, string> = {
  "Campaign Sosial": "bg-pink-200/50",
  Edukasi: "bg-lavender-300/40",
  "Event & Komunitas": "bg-purple-400/30",
  "Merchandise & Cetak": "bg-pink-200/40",
  Dokumentasi: "bg-lavender-300/30",
};

type ProjectCoverProps = {
  project: Project;
  large?: boolean;
};

export function ProjectCover({ project, large = false }: ProjectCoverProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative flex flex-col justify-between overflow-hidden border-2 border-ink ${tones[project.category[0]]} ${
        large ? "aspect-[16/10] p-6" : "aspect-[4/3] p-4"
      }`}
      data-placeholder="true"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="border border-ink bg-paper px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.14em] text-ink">
          {project.category[0]}
        </span>
        <span className="font-display text-lg font-extrabold leading-none text-ink">
          {String(project.order).padStart(2, "0")}
        </span>
      </div>

      <div className="mt-auto">
        <p
          className={`font-display font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-ink ${
            large ? "text-3xl sm:text-4xl" : "text-lg"
          }`}
        >
          {project.title}
        </p>
        <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-soft">
          Visual menyusul
        </p>
      </div>

      <div aria-hidden="true" className="stripe absolute inset-x-0 bottom-0 h-1.5 border-t border-ink" />
    </div>
  );
}
