import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  folders,
  folderLabel,
  type Folder,
  type FinderProject,
  views,
  type FinderView,
} from "@/lib/types";
import { CategoryPicker } from "./CategoryPicker";
import { DesktopIcon } from "./DesktopArt";
import { ProjectCover } from "./ProjectCover";
import { FinderGallery } from "./FinderGallery";

const orderings = ["Urutan awal", "Nama A–Z", "Nama Z–A", "Organisasi", "Jumlah foto"] as const;
const symbols = { Ikon: "grid", Daftar: "list", Galeri: "gallery" } as const;
type Ordering = (typeof orderings)[number];

type FinderProps = {
  projects: FinderProject[];
  folder: Folder;
  view: FinderView;
  select: (folder: Folder) => void;
  setView: (view: FinderView) => void;
  close: () => void;

  minimized: boolean;
  search: boolean;
  setSearch: (open: boolean) => void;
  query: string;
  setQuery: (value: string) => void;
};

export default function Finder({
  projects,
  folder,
  select,
  view,
  setView,
  close,

  minimized,
  search,
  setSearch,
  query,
  setQuery,
}: FinderProps) {
  const [sort, setSort] = useState<Ordering>("Urutan awal");

  const [size, resize] = useState(100);
  const [selected, choose] = useState("");
  const [prior, remember] = useState<FinderView>("Ikon");
  const bar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const files = useRef<HTMLDivElement>(null);
  const key = query.trim().toLocaleLowerCase("id");
  const gallery = view === "Galeri";
  const filtered = projects.filter(
    (p) =>
      (!gallery || p.gallery.length > 0) &&
      (folder === "Semua" || p.category.includes(folder)) &&
      (!key ||
        [p.title, p.organization, ...p.category, ...p.gallery.map((g) => g.alt)]
          .join(" ")
          .toLocaleLowerCase("id")
          .includes(key)),
  );
  if (sort !== "Urutan awal")
    filtered.sort((a, b) => {
      if (sort === "Jumlah foto") return b.gallery.length - a.gallery.length;
      if (sort === "Organisasi") return a.organization.localeCompare(b.organization, "id");
      return (sort === "Nama Z–A" ? -1 : 1) * a.title.localeCompare(b.title, "id");
    });
  const active = filtered.find((p) => p.slug === selected) ?? filtered[0];

  useEffect(() => {
    if (minimized) return;
    const target = search
      ? input.current
      : bar.current?.querySelector<HTMLButtonElement>(".picker > button");
    target?.focus({ preventScroll: true });
  }, [minimized, search]);

  function changeView(next: FinderView) {
    if (gallery && next !== "Galeri") {
      requestAnimationFrame(() =>
        files.current?.querySelector<HTMLElement>('[data-current="true"]')?.focus(),
      );
    } else if (!gallery && next === "Galeri") {
      remember(view);
      requestAnimationFrame(() =>
        files.current?.querySelector<HTMLElement>(".photo-stage")?.focus({ preventScroll: true }),
      );
    }
    setView(next);
  }
  function openPhoto(p: FinderProject) {
    choose(p.slug);
    changeView("Galeri");
  }
  function navigate(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (event.target instanceof HTMLAnchorElement && event.target.matches(".file-item")) {
      const list = event.target.parentElement!;
      const items = Array.from(list.querySelectorAll<HTMLAnchorElement>(".file-item"));
      const columns =
        view === "Ikon" ? getComputedStyle(list).gridTemplateColumns.split(" ").length : 1;
      const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns };
      if (Object.hasOwn(step, event.key)) {
        event.preventDefault();
        const index = items.indexOf(event.target) + step[event.key as keyof typeof step];
        items[index]?.focus();
      }
    }
    if (event.key === "Escape" && (search || gallery)) {
      event.preventDefault();
      event.stopPropagation();
      if (search) {
        setSearch(false);
        setQuery("");
      } else changeView(prior);
    }
  }

  return (
    <section
      className="files"
      aria-label="Foto karya"

      data-min={minimized}
      inert={minimized}
      onKeyDown={navigate}
    >
      <aside className="finder-side" aria-label="Album karya">
        <p>Perpustakaan</p>
        {folders.map((label, i) => (
          <div key={label}>
            {i === 1 && <p>Album</p>}
            <button aria-pressed={folder === label} onClick={() => select(label)}>
              <DesktopIcon name={i ? "folder" : "images"} />
              <span>{folderLabel(label)}</span>
            </button>
          </div>
        ))}
      </aside>
      <div className="filebar" ref={bar} data-search={search}>
        <button
          className="finder-back"
          aria-label={gallery ? "Kembali ke album" : "Tutup Foto"}
          onClick={() => (gallery ? changeView(prior) : close())}
        >
          <DesktopIcon name="left" />
        </button>
        <CategoryPicker
          label="Kategori karya"
          items={folders}
          value={folder}
          select={select}
          format={folderLabel}
        />
        <div className="finder-views" role="group" aria-label="Tampilan foto">
          {views.map((mode) => (
            <button
              key={mode}
              aria-label={"Tampilan " + mode}
              aria-pressed={view === mode}
              onClick={() => changeView(mode)}
            >
              <DesktopIcon name={symbols[mode]} />
            </button>
          ))}
        </div>
        <CategoryPicker
          label="Urutkan"
          items={orderings}
          value={sort}
          icon="sort"
          select={setSort}
        />
        {search ? (
          <div className="finder-search">
            <DesktopIcon name="search" />
            <input
              ref={input}
              value={query}
              placeholder="Cari karya"
              aria-label="Cari di album"
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              aria-label="Tutup pencarian"
              onClick={() => {
                setQuery("");
                setSearch(false);
              }}
            >
              <DesktopIcon name="close" />
            </button>
          </div>
        ) : (
          <button
            className="search-toggle"
            aria-label="Cari di album"
            onClick={() => setSearch(true)}
          >
            <DesktopIcon name="search" />
          </button>
        )}
      </div>
      <div ref={files} className="finder-content" data-view={view}>
        {!active ? (
          <div className="finder-empty">
            <DesktopIcon name="search" />
            <p>Tidak ada karya yang cocok.</p>
            <button
              onClick={() => {
                setQuery("");
                input.current?.focus();
              }}
            >
              Hapus pencarian
            </button>
          </div>
        ) : gallery ? (
          <FinderGallery projects={filtered} project={active} choose={choose} />
        ) : (
          <div
            className="file-items"
            key={folder + view + sort + query}
            style={{ "--icon-size": size + "px" } as CSSProperties}
          >
            {view === "Daftar" && (
              <div className="list-labels" aria-hidden="true">
                <span>Nama</span>
                <span>Organisasi</span>
                <span>Foto</span>
              </div>
            )}
            {filtered.map((p) => (
              <a
                className="file-item"
                href={"/karya/" + p.slug}
                target="_blank"
                rel="noopener noreferrer"
                key={p.slug}
                data-current={selected === p.slug}
                aria-label={(p.gallery.length ? "Pratinjau " : "Detail ") + p.title}
                onClick={(e) => {
                  if (!p.gallery.length || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
                  e.preventDefault();
                  openPhoto(p);
                }}
                onKeyDown={(e) => {
                  if (e.key === " " && p.gallery.length) {
                    e.preventDefault();
                    openPhoto(p);
                  }
                }}
              >
                {p.cover ? <ProjectCover project={p} /> : <DesktopIcon name="document" />}
                <span className="filename">{p.title}</span>
                {view === "Daftar" && (
                  <>
                    <span className="file-org">{p.organization}</span>
                    <span className="file-count">{p.gallery.length || "—"}</span>
                  </>
                )}
              </a>
            ))}
          </div>
        )}
      </div>
      <footer className="finder-status">
        <span>
          <DesktopIcon name="folder" />
          {folderLabel(folder)}
        </span>
        <span aria-live="polite">{filtered.length} karya</span>
        {view === "Ikon" && (
          <input
            aria-label="Ukuran ikon"
            type="range"
            min="76"
            max="148"
            step="8"
            value={size}
            onChange={(e) => resize(e.target.valueAsNumber)}
          />
        )}
      </footer>
    </section>
  );
}
