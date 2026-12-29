"use client";
import dynamic from "next/dynamic";
import { useState, useEffect, useEffectEvent, useRef } from "react";
import { sections, type Destination } from "@/content/room";
import type { Panels } from "./Room";
import { Profile } from "./Profile";
import { isCategory, type Folder, type Project, type FinderView } from "@/lib/types";
import { site } from "@/lib/site";
import {
  AppArt,
  AppleMark,
  Battery,
  Clock,
  DesktopIcon,
  dockApps,
  type MacApp,
} from "./DesktopArt";
import { MacWindow, type WindowState } from "./MacWindow";
import { Avatar, Settings, type ThemeProps } from "./Settings";
import { PhoneScreen, isPhone } from "./Phone";
import type { NotesGuard } from "./Notes";
import { Reader } from "./Reader";

const Notes = dynamic(() => import("./Notes"));
const Finder = dynamic(() => import("./Finder"), {
  loading: () => (
    <div className="loading-window" role="status">
      Membuka folder…
    </div>
  ),
});
const titles: Record<MacApp, string> = {
  finder: "Finder",
  contacts: "Tentang Julia",
  photos: "Foto",
  browser: "Safari",
  notes: "Catatan",
  mail: "Kontak",
  settings: "Pengaturan Sistem",
};
type Filter = { category: Folder } | null;

function PhotoLibrary({
  projects,
  filter,
  close,
  minimized,
}: {
  projects: Project[];
  filter: Filter;
  close: () => void;
  minimized: boolean;
}) {
  const [folder, setFolder] = useState<Folder>("Semua");
  const [view, setView] = useState<FinderView>("Galeri");
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  function choose(item: Folder) {
    setFolder(item);
    setQuery("");
    setSearch(false);
  }
  const [lastFilter, remember] = useState<Filter>(null);
  if (filter && filter !== lastFilter) {
    remember(filter);
    choose(filter.category);
    setView("Ikon");
  }
  return (
    <Finder
      projects={projects}
      folder={folder}
      view={view}
      select={choose}
      setView={setView}
      close={close}
      minimized={minimized}
      search={search}
      setSearch={setSearch}
      query={query}
      setQuery={setQuery}
    />
  );
}
type Props = {
  projects: Project[];
  panels: Panels;
  section: Destination | null;
  focused: boolean;
  leave: () => void;
  shut: () => void;
} & ThemeProps;

export function Projects({
  projects,
  section,
  panels,
  focused,
  leave,
  shut,
  night,
  changeTheme,
}: Props) {
  const noteGuard = useRef<NotesGuard>(null);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [fileSection, selectFile] = useState<keyof Panels | null>(null);
  const [request, read] = useState<{ slug: string } | null>(null);
  const [filter, setFilter] = useState<Filter>(null);
  const [start] = useState(() => Date.now());
  const [lastSection, rememberSection] = useState<Destination | null | undefined>(undefined);
  const [entered, setEntered] = useState(false);
  const front = windows.filter((w) => w.mode === "open").at(-1)?.app;
  function open(app: MacApp) {
    const phone = isPhone();
    setWindows((list) => [
      ...list
        .filter((w) => w.app !== app)
        .map((w): WindowState => (phone && w.mode === "open" ? { ...w, mode: "mini" } : w)),
      { app, mode: "open" },
    ]);
  }
  function mode(app: MacApp, value: WindowState["mode"], confirmed = false) {
    if (
      !confirmed &&
      app === "notes" &&
      value === "closing" &&
      noteGuard.current?.canClose() === false
    )
      return;
    setWindows((list) => list.map((w) => (w.app === app ? { ...w, mode: value } : w)));
  }
  function remove(app: MacApp) {
    setWindows((list) => list.filter((w) => w.app !== app || w.mode !== "closing"));
    if (app === "browser") read(null);
    if (app === "finder") selectFile(null);
    if (app === "photos") setFilter(null);
  }
  function navigate(key: Destination) {
    if (key === "karya") open("photos");
    else if (key === "tentang") open("contacts");
    else if (key === "kontak") open("mail");
    else {
      selectFile(key);
      open("finder");
    }
  }
  // Preparing the desktop for the camera must not mount a window offscreen.
  if (focused && (!entered || section !== lastSection)) {
    setEntered(true);
    rememberSection(section);
    if (section) navigate(section);
    else if (!entered && !isPhone()) open("contacts");
  } else if (!focused && lastSection) rememberSection(null);
  const onFilter = useEffectEvent((e: Event) => {
    const category = (e as CustomEvent<string>).detail;
    if (category === "Semua" || isCategory(category)) {
      setFilter({ category });
      open("photos");
    }
  });
  useEffect(() => {
    const media = matchMedia("(max-width: 700px)");
    function resize() {
      if (media.matches)
        setWindows((list) => list.map((w) => (w.mode === "open" ? { ...w, mode: "mini" } : w)));
    }
    media.addEventListener("change", resize);
    window.addEventListener("portfolio:filter", onFilter);
    return () => {
      media.removeEventListener("change", resize);
      window.removeEventListener("portfolio:filter", onFilter);
    };
  }, []);
  function content({ app, mode: state }: WindowState) {
    const close = () => mode(app, "closing");
    switch (app) {
      case "finder":
        return (
          <Profile
            active={fileSection}
            home={() => selectFile(null)}
            panels={panels}
            navigate={navigate}
          />
        );
      case "photos":
        return (
          <PhotoLibrary
            projects={projects}
            filter={filter}
            close={close}
            minimized={state !== "open"}
          />
        );
      case "notes":
        return <Notes guard={noteGuard} close={() => mode("notes", "closing", true)} />;
      case "settings":
        return (
          <>
            <div className="handle" />
            <Settings
              projects={projects}
              night={night}
              changeTheme={changeTheme}
              shut={shut}
              start={start}
            />
          </>
        );
      case "browser":
        return <Reader projects={projects} request={request} close={close} />;
      case "mail":
      case "contacts":
        return (
          <>
            <div className="handle" />
            <div className="personal" tabIndex={0}>
              {app === "contacts" ? panels.tentang : panels.kontak}
            </div>
          </>
        );
    }
  }
  return (
    <section
      className="desktop"
      aria-label="Desktop Julia"
      data-window={!!front}
      onKeyDown={(e) => {
        if (
          e.key === "Escape" &&
          front &&
          !e.defaultPrevented &&
          !document.querySelector("dialog[open]")
        ) {
          e.stopPropagation();
          mode(front, isPhone() ? "mini" : "closing");
        }
      }}
      onClick={(e) => {
        if (e.defaultPrevented || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
        if (e.target === e.currentTarget && front) {
          setWindows((list) => list.map((w) => (w.mode === "open" ? { ...w, mode: "mini" } : w)));
          return;
        }
        const link = (e.target as Element).closest("a");
        if (!link) return;
        const href = link.getAttribute("href") ?? "";
        const dest = sections.find((item) => href === "#" + item);
        if (dest) {
          e.preventDefault();
          navigate(dest);
          return;
        }
        const project = projects.find((item) => href === "/karya/" + item.slug);
        if (project) {
          e.preventDefault();
          read({ slug: project.slug });
          open("browser");
        }
      }}
    >
      <PhoneScreen
        open={open}
        leave={leave}
        home={() => {
          if (front) mode(front, "mini");
        }}
        cv={() => navigate("cv")}
        active={!!front}
      />
      <header className="menu-bar">
        <button className="apple-home" aria-label="Kembali ke meja" onClick={leave}>
          <AppleMark />
        </button>
        <button onClick={() => open("contacts")}>
          <strong>Julia</strong>
        </button>
        <button onClick={() => open("photos")}>Karya</button>
        <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn
        </a>
        <a href={site.github} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        <a href={"mailto:" + site.email}>Email</a>
        <div className="status-icons">
          <Battery />
          <DesktopIcon name="wifi" />
        </div>
        <Clock />
      </header>
      <button className="user-tile" onClick={() => open("contacts")}>
        <Avatar />
        Julia
      </button>
      <div className="folders">
        <button onClick={() => navigate("karya")}>
          <i className="folder-icon" />
          <span>Karya</span>
        </button>
        <button onClick={() => navigate("pengalaman")}>
          <i className="folder-icon" />
          <span>Pengalaman</span>
        </button>
        <button onClick={() => navigate("cv")}>
          <i className="cv-file" />
          <span>CV Julia</span>
        </button>
      </div>
      {dockApps.map((app) => {
        const layer = windows.findIndex((w) => w.app === app);
        const state = windows[layer];
        return state ? (
          <MacWindow
            key={app}
            state={state}
            title={titles[app]}
            front={front === app}
            layer={layer}
            raise={() => open(app)}
            onMode={(value) => mode(app, value)}
            remove={() => remove(app)}
          >
            {content(state)}
          </MacWindow>
        ) : null;
      })}
      <nav className="app-dock" aria-label="Dock">
        {dockApps.map((app) => (
          <button
            key={app}
            data-dock={app}
            aria-label={titles[app]}
            onClick={() => open(app)}
            data-running={windows.some((w) => w.app === app && w.mode !== "closing")}
          >
            <AppArt app={app} />
          </button>
        ))}
      </nav>
    </section>
  );
}
