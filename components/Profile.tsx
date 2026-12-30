import { useLayoutEffect, useRef } from "react";
import { sections, destinations, type Destination } from "@/content/room";
import type { Panels } from "./Room";
import { DesktopIcon } from "./DesktopArt";
import { RoomIcon } from "./RoomIcon";

import { CategoryPicker } from "./CategoryPicker";

type Props = {
  active: keyof Panels | null;
  home: () => void;
  panels: Panels;

  navigate: (key: Destination) => void;
};
export function Profile({ active, panels, home, navigate }: Props) {
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    body.current?.focus({ preventScroll: true });
  }, [active]);
  return (
    <section className="files profile" aria-label={active ? destinations[active] : "Berkas Julia"}>
      <nav className="finder-side" aria-label="Profil Julia">
        <p>Favorit</p>
        <button aria-pressed={!active} onClick={home}>
          <DesktopIcon name="folder" />
          Berkas Julia
        </button>
        {sections.map((item) => (
          <button key={item} aria-pressed={item === active} onClick={() => navigate(item)}>
            <RoomIcon name={item} />
            {destinations[item]}
          </button>
        ))}
      </nav>
      <div className="filebar">
        {active ? (
          <>
            <button
              data-back="true"
              aria-label="Kembali ke Berkas Julia"
              className="files-home"
              onClick={home}
            >
              <DesktopIcon name="left" />
            </button>
            <CategoryPicker
              items={sections}
              label="Bagian portofolio"
              value={active}
              format={(item) => destinations[item]}
              select={navigate}
            />
          </>
        ) : (
          <strong className="files-title">Berkas Julia</strong>
        )}
      </div>
      <div className="profile-body" data-root={!active} key={active} ref={body} tabIndex={-1}>
        {active ? (
          panels[active]
        ) : (
          <div className="file-shelf">
            {sections
              .filter((item) => item !== "tentang" && item !== "kontak")
              .map((item) => (
                <button key={item} onClick={() => navigate(item)}>
                  <i className={item === "cv" ? "cv-file" : "folder-icon"} aria-hidden="true" />
                  <span>{destinations[item]}</span>
                  <DesktopIcon name="right" />
                </button>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
