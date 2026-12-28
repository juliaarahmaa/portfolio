"use client";
import { useEffect, useState, type ReactNode } from "react";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import { folders, folderLabel } from "@/lib/types";

// Only the wall lettering is visible before an object opens.
const nameFace = localFont({
  src: "../app/bricolage-wall.woff2",
  display: "swap",
  weight: "565",
  variable: "--wall-name",
});
const roleFace = localFont({
  src: "../app/instrument-wall.woff2",
  display: "swap",
  weight: "530",
  variable: "--wall-role",
});

function Clock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
    });
    let timer = 0;
    function tick() {
      setTime(clock.format(new Date()));
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    return () => clearTimeout(timer);
  }, []);
  return (
    <span className="screen-clock" aria-hidden="true">
      {time}
    </span>
  );
}

export function Hero({ focused, children }: { focused: boolean; children: ReactNode }) {
  return (
    <>
      <header className={["wall-type", nameFace.variable, roleFace.variable].join(" ")}>
        <h1>{site.name}</h1>
        <p>{site.role}</p>
      </header>
      <div className="display" data-to="karya">
        <div inert={focused}>
          <a
            className="spot monitor"
            href="#karya"
            aria-controls="desktop"
            aria-expanded={focused}
            onClick={() =>
              window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: null }))
            }
          >
            <Clock />
            <span className="visually-hidden">Buka karya di monitor</span>
          </a>
          <div className="mini-dock" aria-hidden="true">
            {folders.map((folder) => (
              <i className="folder-icon" key={folder} />
            ))}
          </div>
          <div className="dock">
            {folders.map((folder) => (
              <a
                key={folder}
                href="#karya"
                aria-label={"Folder " + folderLabel(folder)}
                aria-controls="desktop"
                aria-expanded={focused}
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: folder }))
                }
              >
                <i className="folder-icon" />
              </a>
            ))}
          </div>
        </div>
        {children}
      </div>
    </>
  );
}
