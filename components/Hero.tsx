"use client";
import { useEffect, useState } from "react";
import localFont from "next/font/local";
import { site } from "@/lib/site";
import { folders, folderLabel } from "@/lib/types";

const nameFace = localFont({
  src: "../app/cormorant-monitor.woff2",
  display: "swap",
  weight: "500",
});
const roleFace = localFont({ src: "../app/inter-monitor.woff2", display: "swap", weight: "400" });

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

export function Hero() {
  return (
    <div className="display" data-to="karya">
      <a
        className="spot monitor"
        href="#karya"
        aria-haspopup="dialog"
        onClick={() => window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: null }))}
      >
        <Clock />
        <h1 className={nameFace.className}>{site.name}</h1>
        <p className={roleFace.className}>{site.role}</p>
        <span className="visually-hidden">Buka karya di monitor</span>
      </a>
      <div className="dock">
        {folders.map((folder) => (
          <a
            key={folder}
            href="#karya"
            aria-label={"Folder " + folderLabel(folder)}
            aria-haspopup="dialog"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: folder }))
            }
          >
            <i className="folder-icon" />
          </a>
        ))}
      </div>
    </div>
  );
}
