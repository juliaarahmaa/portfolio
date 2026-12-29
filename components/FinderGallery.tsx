import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { FinderProject } from "@/lib/types";
import { DesktopIcon } from "./DesktopArt";
import { ProjectCover } from "./ProjectCover";

type GalleryProps = {
  projects: FinderProject[];
  project: FinderProject;
  choose: (slug: string) => void;
};

export function FinderGallery({ projects, project, choose }: GalleryProps) {
  const [photo, setPhoto] = useState({ slug: project.slug, index: 0 });
  const [large, enlarge] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const index = photo.slug === project.slug ? photo.index : 0;
  const item = project.gallery[index];
  const touch = useRef(0);
  const position = projects.indexOf(project);
  const count = project.gallery.length;
  useEffect(() => {
    const reel = strip.current;
    const button = reel?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (reel && button) {
      reel.scrollLeft = button.offsetLeft - (reel.clientWidth - button.offsetWidth) / 2;
    }
  }, [project, position]);

  function move(by: number) {
    let next = project;
    let n = index + by;
    if (n < 0 || n >= count) {
      next = projects[(position + by + projects.length) % projects.length];
      n = by > 0 ? 0 : Math.max(0, next.gallery.length - 1);
      choose(next.slug);
    }
    setPhoto({ slug: next.slug, index: n });
  }

  return (
    <div
      className="photo-browser"
      data-large={large}
      onKeyDown={(e) => {
        if (e.key === "Escape" && large) {
          e.stopPropagation();
          e.preventDefault();
          enlarge(false);
        }
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          move(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      {large && (
        <button
          className="photo-dismiss"
          aria-label="Tutup pembesaran"
          onClick={() => {
            enlarge(false);
            stage.current?.focus({ preventScroll: true });
          }}
        >
          <DesktopIcon name="close" />
        </button>
      )}
      <div
        className="photo-canvas"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const delta = touch.current - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 48) move(Math.sign(delta));
        }}
      >
        <button
          aria-label="Foto sebelumnya"
          onClick={() => move(-1)}
          disabled={count < 2 && projects.length === 1}
        >
          <DesktopIcon name="left" />
        </button>
        <button
          className="photo-stage"
          ref={stage}
          aria-label={(large ? "Perkecil pratinjau " : "Perbesar pratinjau ") + item.alt}
          aria-pressed={large}
          onClick={() => enlarge(!large)}
        >
          <Image key={item.src} fill unoptimized loading="eager" src={item.src} alt={item.alt} />
        </button>
        <button
          aria-label="Foto berikutnya"
          onClick={() => move(1)}
          disabled={count < 2 && projects.length === 1}
        >
          <DesktopIcon name="right" />
        </button>
      </div>
      <div className="photo-meta" aria-live="polite">
        <strong>{project.title}</strong>
        {item && (
          <span>
            {index + 1} / {count}
            <span> · {item.alt}</span>
          </span>
        )}
        <p>{project.organization}</p>
        <p>{project.period}</p>
        <a href={"/karya/" + project.slug} target="_blank" rel="noopener noreferrer">
          Detail karya <DesktopIcon name="external" />
        </a>
      </div>
      <div className="photo-strip" ref={strip} role="group" aria-label="Pilih karya">
        {projects.map((p) => (
          <button
            key={p.slug}
            aria-label={p.title}
            aria-pressed={project === p}
            onClick={() => {
              choose(p.slug);
              setPhoto({ slug: p.slug, index: 0 });
            }}
          >
            <ProjectCover project={p} />
          </button>
        ))}
      </div>
    </div>
  );
}
