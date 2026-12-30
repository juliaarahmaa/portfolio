"use client";

import { useEffect, useState } from "react";

const paths = {
  globe: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20Z",
  compose: "M13 4H5q-2 0-2 2v13q0 2 2 2h13q2 0 2-2v-8M9 15l1-4L19 2l3 3-9 9zM17 4l3 3",
  trash: "M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7",
  unlock: "M6 9h12v12H6zm10 0V7a4 4 0 0 1 8 0m-12 6v2",
  sidebar: "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM9 4v16M5 8h1m-1 4h1",
  checklist: "m2 6 2 2 4-4m3 3h10M2 17a3 3 0 1 1 6 0 3 3 0 1 1-6 0Zm9 0h10",
  copy: "M9 9h12v12H9zM5 15H3V3h12v2",

  mail: "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm-1 2 9 7 9-7",
  timer: "M5 3h14M5 21h14M7 3v4c0 3 10 7 10 10v4M17 3v4c0 3-10 7-10 10v4",
  storage: "M2 14l3-9h14l3 9v5H2zm0 0h20m-4 2.5h1",
  lock: "M6 9h12v12H6zM8 9V7a4 4 0 0 1 8 0v2m-4 5v2",
  night: "M20 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 10 11Z",
  bloom:
    "M12 12C-1 8 6-2 10 5l2 7C14-2 24 5 17 9l-5 3C26 12 20 23 15 17l-3-5C13 26 2 21 7 16l5-4C0 17-1 6 6 9Z",
  search: "M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5L21 21",
  left: "m15 5-7 7 7 7",
  right: "m9 5 7 7-7 7",
  down: "m6 9 6 6 6-6",
  check: "m4 13 5 5L20 6",
  folder: "M2 18V6a2 2 0 0 1 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2ZM3 9.5h18",
  grid: "M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z",
  list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  gallery: "M3 4h18v12H3zM3 20h3m3 0h2m3 0h2m3 0h2",
  sort: "M3 5h12M3 11h8m-8 6h5m10-7v10l-4-4m4 4 4-4",
  images:
    "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm-2 12 5-5 5 5 3-3 5 5M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z",
  document: "M6 2h8l5 5v15H5V2zm8 0v6h5M9 12h6m-6 4h5",
  wifi: "M2 8a16 16 0 0 1 20 0M5 12a11.5 11.5 0 0 1 14 0M8.5 16a5.7 5.7 0 0 1 7 0M12 20h.01",
  external: "M6 18 18 6M7 6h11v11",
  close: "M6 6l12 12M6 18 18 6",
  minimize: "M4 12h16",
  expand: "M4 14V4h10m6 6v10H10",
};
export type DesktopSymbol = keyof typeof paths;
export function DesktopIcon({ name }: { name: DesktopSymbol }) {
  return (
    <svg
      className="desk-symbol"
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(undefined, {
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
    });
    let timer = 0;
    function tick() {
      clearTimeout(timer);
      const now = new Date();
      setTime(
        fmt
          .formatToParts(now)
          .filter((t) => t.type === "hour" || t.type === "minute")
          .map((t) => t.value)
          .join(":"),
      );
      timer = window.setTimeout(tick, 60000 - (now.getTime() % 60000));
    }
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return <time className="screen-clock">{time}</time>;
}
export function AppleMark() {
  return (
    <svg viewBox="0 0 50 56" aria-hidden="true" fill="currentColor">
      <path d="M25 13C25 6 30 1 37 0 37 7 32 12 25 13ZM46 20C35 28 41 37 48 39 43 50 40 55 34 55 30 55 29 52 24 52S18 55 14 55C7 55 0 40 0 30S6 14 14 14C19 14 22 17 25 17S31 13 36 14Q42 14 46 20Z" />
    </svg>
  );
}
export function Battery() {
  return (
    <svg width="23" height="12" viewBox="0 0 28 14" aria-hidden="true" fill="currentColor">
      <rect
        x=".5"
        y=".5"
        width="24"
        height="13"
        rx="3.5"
        stroke="currentColor"
        fill="none"
        opacity=".55"
      />
      <rect x="2" y="2" width="19" height="10" rx="2" />
      <path d="M26 4q4 3 0 6Z" />
    </svg>
  );
}
export const dockApps = [
  "finder",
  "contacts",
  "photos",
  "browser",
  "notes",
  "mail",
  "settings",
] as const;
export type MacApp = (typeof dockApps)[number];
export function AppArt({ app }: { app: (typeof dockApps)[number] }) {
  return (
    <i className={"dock-art app-" + app} aria-hidden="true">
      {app === "finder" && (
        <svg viewBox="0 0 48 48">
          <path fill="var(--mac-white)" d="M30 0h18v48H27c-3-5-4-11-4-17h-6Q19 12 30 0" />
          <path
            d="M12 12v6m24-6v6M8 29q15 13 32-1"
            fill="none"
            stroke="var(--mac-ink)"
            strokeLinecap="round"
            strokeWidth="2.2"
          />
        </svg>
      )}
      {app === "photos" &&
        Array.from({ length: 8 }, (_, i) => (
          <b
            key={i}
            style={{
              transform: "rotate(" + i * 45 + "deg)",
              backgroundColor: "hsl(" + (i * 45 + 23) + " 84% 54% / .79)",
            }}
          />
        ))}
      {app === "mail" && (
        <svg viewBox="0 0 48 48">
          <rect fill="var(--mac-white)" x="5" y="11" width="38" height="26" rx="4" />
          <path
            fill="none"
            stroke="var(--mac-blue)"
            strokeWidth="1.6"
            d="m4 12 20 15 20-15M4 36l14-14m26 14L30 22"
          />
        </svg>
      )}
      {app === "contacts" && (
        <svg viewBox="0 0 48 48" fill="white">
          <path fill="var(--mac-yellow)" d="M42 0h6v16h-6z" />
          <path fill="var(--mac-red)" d="M42 16h6v16h-6z" />
          <path fill="var(--mac-sky)" d="M42 32h6v16h-6z" />
          <circle cx="21" cy="24" r="15" fill="currentColor" />
          <circle cx="21" cy="19" r="6" />
          <path d="M11 32c0-8 20-8 20 0q-10 10-20 0" />
        </svg>
      )}
      {app === "settings" && (
        <svg viewBox="0 0 48 48" fill="none" stroke="white">
          <circle cx="24" cy="24" r="18.5" strokeWidth="2.2" />
          <circle cx="24" cy="24" r="14" strokeDasharray="1.27 1.66" strokeWidth="6" />
          <circle cx="24" cy="24" r="11.5" strokeWidth="1.8" />
          <circle cx="24" cy="24" r="3" strokeWidth="2.6" />
          <path d="M24 28v8M20.5 22l-7-4M27.5 22l7-4" strokeWidth="2.6" />
        </svg>
      )}
    </i>
  );
}
