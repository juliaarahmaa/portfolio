"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, isCategory, type Category, type Project } from "@/lib/types";
import { FeaturedProject, ProjectRow } from "./ProjectCard";
import { SectionHeading } from "./SectionHeading";

type Filter = Category | "Semua";

const filters: Filter[] = ["Semua", ...categories];

export function Projects({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState<Filter>("Semua");

  useEffect(() => {
    const onFilter = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail && isCategory(detail)) setActive(detail);
    };

    window.addEventListener("portfolio:filter", onFilter);
    return () => window.removeEventListener("portfolio:filter", onFilter);
  }, []);

  const filtered = useMemo(
    () =>
      active === "Semua"
        ? projects
        : projects.filter((project) => project.category.includes(active)),
    [active, projects],
  );

  const featured = filtered[0];
  const rest = filtered.slice(1);

  return (
    <section
      id="karya"
      aria-labelledby="karya-title"
      data-reveal=""
      className="mx-auto w-full max-w-[1320px] px-6 py-20 sm:px-10 sm:py-28"
    >
      <SectionHeading id="karya-title" index="02" title="Karya" />

      <div
        className="mt-8 flex flex-wrap items-center gap-2 border-b-2 border-ink pb-3"
        role="group"
        aria-label="Filter kategori karya"
      >
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={active === filter}
            onClick={() => setActive(filter)}
            className={`inline-flex min-h-11 items-center border-2 px-3 font-mono text-[9px] font-medium uppercase tracking-[0.14em] transition-colors duration-[120ms] ${
              active === filter
                ? "border-ink bg-ink text-paper"
                : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            {filter}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {active === "Semua"
          ? `Menampilkan ${filtered.length} karya.`
          : `Menampilkan ${filtered.length} karya kategori ${active}.`}
      </p>

      <div key={active}>
        {featured ? (
          <div className="project-enter mt-10">
            <FeaturedProject project={featured} index={featured.order} />
          </div>
        ) : null}

        {rest.length > 0 ? (
          <ol className="mt-12 border-t-2 border-ink">
            {rest.map((project, index) => (
              <li
                key={project.slug}
                className="project-row-enter"
                style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
              >
                <ProjectRow project={project} index={project.order} />
              </li>
            ))}
          </ol>
        ) : null}

        {!featured ? (
          <p className="project-enter mt-8 text-sm text-ink-soft">
            Belum ada karya di kategori ini.
          </p>
        ) : null}
      </div>

      <a
        href="https://s.id/PortfolioJulia"
        target="_blank"
        rel="noopener noreferrer"
        className="btn-brutal-outline mt-10"
      >
        Lihat portofolio lengkap <span aria-hidden="true">↗</span>
      </a>
    </section>
  );
}
