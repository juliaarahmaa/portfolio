"use client";
import { useEffect, useState, useRef } from "react";
import { folders, folderLabel, isCategory, type Folder, type ProjectPreview } from "@/lib/types";
import { site } from "@/lib/site";
import { ProjectCard } from "./ProjectCard";
import { RoomIcon as Icon } from "./RoomIcon";

import { CategoryPicker } from "./CategoryPicker";
export function Projects({ projects }: { projects: ProjectPreview[] }) {
  const [folder, open] = useState<Folder | null>(null);
  const previous = useRef<HTMLButtonElement | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function filter(event: Event) {
      const category = (event as CustomEvent<string>).detail;
      if (category === null || category === "Semua" || isCategory(category)) open(category);
    }
    window.addEventListener("portfolio:filter", filter);
    return () => window.removeEventListener("portfolio:filter", filter);
  }, []);

  const filtered = projects.filter(
    (p) => !folder || folder === "Semua" || p.category.includes(folder),
  );
  return (
    <section className="desktop" aria-label="Desktop Julia">
      <header>
        <b>{site.name}</b>
        <a href={site.portfolioUrl} target="_blank" rel="noopener noreferrer">
          Portofolio lengkap ↗
        </a>
      </header>
      <div className="folders" hidden={!!folder}>
        {folders.map((label) => (
          <button
            key={label}
            onClick={(e) => {
              previous.current = e.currentTarget;
              open(label);
              requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
            }}
          >
            <i className="folder-icon" aria-hidden="true" />
            {folderLabel(label)}
          </button>
        ))}
      </div>
      <div className="files" hidden={!folder}>
        <div className="filebar">
          <button
            aria-label="Kembali ke desktop"
            ref={back}
            onClick={() => {
              open(null);
              requestAnimationFrame(() =>
                (
                  previous.current ?? document.querySelector<HTMLButtonElement>(".folders button")
                )?.focus({ preventScroll: true }),
              );
            }}
          >
            <Icon name="back" />
          </button>
          {folder && <CategoryPicker value={folder} select={open} />}
          <small aria-live="polite">{filtered.length} karya</small>
        </div>
        <div className="prints" key={folder}>
          {filtered.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
