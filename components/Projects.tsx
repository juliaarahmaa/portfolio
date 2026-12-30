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
import { PhoneScreen, TaskControls, isPhone } from "./Phone";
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
  const [switching, setSwitching] = useState(false);
  const [source, setSource] = useState<MacApp | null>(null);
  const edge = useRef<{ x: number; y: number } | null>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [fileSection, selectFile] = useState<keyof Panels | null>(null);
  const [request, read] = useState<{ slug: string } | null>(null);
  const [filter, setFilter] = useState<Filter>(null);
  const [start] = useState(() => Date.now());
  const [lastSection, rememberSection] = useState<Destination | null | undefined>(undefined);
  const [entered, setEntered] = useState(false);
  const front = windows.filter((w) => w.mode === "open").at(-1)?.app;
  const hasApps = windows.some((w) => w.mode !== "closing");
  if (switching && (!focused || !windows.length)) setSwitching(false);
  function open(app: MacApp, origin?: DOMRect) {
    const phone = isPhone();
    setSwitching(false);
    if (phone) setSource(front && front !== app ? front : null);
    setWindows((list) => [
      ...list
        .filter((w) => w.app !== app)
        .map((w): WindowState => (phone && w.mode === "open" ? { ...w, mode: "mini" } : w)),
      { app, mode: "open", origin },
    ]);
  }
  function mode(app: MacApp, value: WindowState["mode"], confirmed = false) {
    if (
      !confirmed &&
      app === "notes" &&
      value === "closing" &&
      noteGuard.current?.canClose() === false
    ) {
      if (switching) open("notes");
      return;
    }
    setWindows((list) => list.map((w) => (w.app === app ? { ...w, mode: value } : w)));
  }
  function home() {
    setSwitching(false);
    setSource(null);
    if (front) mode(front, "mini");
  }
  function back() {
    if (switching) return home();
    if (!front) return leave();
    const current = stack.current?.querySelector<HTMLElement>('.mac-window[data-front="true"]');
    const up = current?.querySelector<HTMLButtonElement>("[data-back=true]");
    if (up) return up.click();
    if (source && windows.some((w) => w.app === source && w.mode === "mini")) {
      open(source);
      setSource(null);
      return;
    }
    home();
  }
  function recents() {
    home();
    setSwitching(true);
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
      setSwitching(false);
      setSource(null);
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
  useEffect(() => {
    if (switching && stack.current) {
      stack.current.scrollLeft = 0;
      stack.current
        .querySelector<HTMLButtonElement>('[data-first="true"] .task-resume')
        ?.focus({ preventScroll: true });
    }
  }, [switching]);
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
      data-entered={entered}
      data-window={!!front}
      data-switching={switching}
      onTouchStartCapture={(e) => {
        const touch = e.touches[0];
        edge.current =
          isPhone() && !switching && touch.clientX < 24 && e.touches.length === 1
            ? { x: touch.clientX, y: touch.clientY }
            : null;
      }}
      onTouchCancelCapture={() => {
        edge.current = null;
      }}
      onTouchEndCapture={(e) => {
        const start = edge.current;
        edge.current = null;
        if (!start || document.querySelector("dialog[open]")) return;
        const touch = e.changedTouches[0];
        const dx = touch.clientX - start.x;
        if (dx > 70 && dx > 1.6 * Math.abs(touch.clientY - start.y)) back();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && switching && !e.defaultPrevented) {
          e.stopPropagation();
          home();
          return;
        }
        if (
          e.key === "Escape" &&
          front &&
          !e.defaultPrevented &&
          !document.querySelector("dialog[open]")
        ) {
          e.stopPropagation();
          if (isPhone()) back();
          else mode(front, "closing");
        }
      }}
      onClick={(e) => {
        if (e.defaultPrevented || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
        if (e.target === e.currentTarget && front) {
          setWindows((list) => list.map((w) => (w.mode === "open" ? { ...w, mode: "mini" } : w)));
          return;
        }
        const project = (e.target as Element).closest<HTMLElement>("[data-project]")?.dataset
          .project;
        if (project) {
          read({ slug: project });
          open("browser");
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
      }}
    >
      <PhoneScreen
        open={open}
        leave={leave}
        home={home}
        back={back}
        switching={switching}
        recents={recents}
        hasApps={hasApps}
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
      <div
        ref={stack}
        className="app-stack"
        role={switching ? "group" : undefined}
        aria-label={switching ? "Aplikasi terbaru" : undefined}
        onClick={(e) => {
          if (switching && e.target === e.currentTarget) home();
        }}
      >
        {dockApps.map((app) => {
          const layer = windows.findIndex((w) => w.app === app);
          const state = windows[layer];
          return state ? (
            <div
              className="task-card"
              key={app}
              style={{ order: windows.length - layer }}
              data-first={layer === windows.length - 1}
              data-closing={state.mode === "closing"}
            >
              <MacWindow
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
              {switching && state.mode !== "closing" && (
                <TaskControls
                  app={app}
                  resume={(rect) => open(app, rect)}
                  dismiss={() => mode(app, "closing")}
                />
              )}
            </div>
          ) : null;
        })}
      </div>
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
