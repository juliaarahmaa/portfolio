import { useState, useLayoutEffect, useRef } from "react";
import { site } from "@/lib/site";
import type { Project } from "@/lib/types";
import { DesktopIcon } from "./DesktopArt";
import { ProjectCover } from "./ProjectCover";
import { Gallery } from "./Gallery";

type Props = { projects: Project[]; request: { slug: string } | null; close: () => void };

function Detail({ project: p }: { project: Project }) {
  return (
    <article>
      <small>
        {p.organization} · {p.period}
      </small>
      <h2>{p.title}</h2>
      <p>{p.summary}</p>
      <p>
        <strong>{p.role}</strong> <br />
        {p.tools.join(" · ")}
      </p>
      <Gallery items={p.gallery} />
      {(
        [
          ["Tanggung jawab", p.responsibilities],
          ["Proses", p.process],
          ["Hasil", p.results],
        ] as const
      ).map(([heading, values]) =>
        values?.length ? (
          <section key={heading}>
            <h3>{heading}</h3>
            <ul>
              {values.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ) : null,
      )}
    </article>
  );
}

export function Reader({ projects, request, close }: Props) {
  const [tabs, setTabs] = useState([request?.slug ?? ""]);
  const [closing, setClosing] = useState<string[]>([]);
  const [active, select] = useState(tabs[0]);
  const current = useRef<HTMLButtonElement>(null);
  function open(slug: string) {
    setTabs((items) => (items.includes(slug) ? items : [...items, slug]));
    select(slug);
  }
  const [previous, remember] = useState(request);
  if (request !== previous) {
    remember(request);
    if (request) open(request.slug);
  }
  useLayoutEffect(() => {
    current.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);
  function remove(slug: string) {
    if (tabs.length === 1) {
      close();
      return;
    }
    if (active === slug) select(tabs[tabs.indexOf(slug) + 1] ?? tabs[tabs.indexOf(slug) - 1]);
    setTabs(tabs.filter((t) => t !== slug));
  }
  return (
    <div className="reader">
      <div className="handle">
        <span>{new URL(site.siteUrl).hostname}</span>
        <button title="Tab baru" aria-label="Tab baru" onClick={() => open("")}>
          +
        </button>
      </div>
      <nav className="tabs" aria-label="Tab karya">
        {tabs.map((slug) => {
          const name = projects.find((p) => p.slug === slug)?.title ?? "Semua karya";
          return (
            <div
              key={slug}
              data-selected={slug === active}
              data-closing={closing.includes(slug)}
              onAnimationEnd={(e) => {
                if (e.animationName === "tab-out") {
                  setClosing((items) => items.filter((i) => i !== slug));
                  remove(slug);
                }
              }}
            >
              <button
                aria-label={"Tutup tab " + name}
                onClick={() => {
                  if (tabs.length === 1 || matchMedia("(prefers-reduced-motion:reduce)").matches)
                    remove(slug);
                  else setClosing((items) => [...items, slug]);
                }}
              >
                <DesktopIcon name="close" />
              </button>
              <button
                aria-current={slug === active ? "page" : undefined}
                ref={slug === active ? current : null}
                onClick={() => select(slug)}
              >
                {name}
              </button>
            </div>
          );
        })}
      </nav>
      {tabs.map((slug) => {
        const p = projects.find((item) => item.slug === slug);
        return (
          <div className="reader-page" hidden={active !== slug} key={slug} tabIndex={0}>
            {p ? (
              <Detail project={p} />
            ) : (
              <article>
                <h2>Semua karya</h2>
                <div className="reader-index">
                  {projects.map((item) => (
                    <button key={item.slug} onClick={() => open(item.slug)}>
                      {item.cover ? (
                        <ProjectCover project={item} />
                      ) : (
                        <DesktopIcon name="document" />
                      )}
                      {item.title}
                    </button>
                  ))}
                </div>
                <a href={site.portfolioUrl} target="_blank" rel="noopener noreferrer">
                  Portofolio lengkap <DesktopIcon name="external" />
                </a>
              </article>
            )}
          </div>
        );
      })}
    </div>
  );
}
