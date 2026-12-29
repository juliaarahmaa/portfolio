import Image from "next/image";
import { useState, useEffect } from "react";
import { site } from "@/lib/site";
import { employer, position } from "@/content/room";
import { DesktopIcon } from "./DesktopArt";
import type { Project } from "@/lib/types";

export type ThemeProps = { night: boolean; changeTheme: (value: boolean) => void };
const choices = [
  ["night", "Tampilan"],
  ["timer", "Waktu Layar"],
  ["storage", "Penyimpanan"],
  ["lock", "Privasi & Keamanan"],
] as const;
type Pane = "profile" | (typeof choices)[number][0];
export function Avatar() {
  return <Image unoptimized className="avatar" src="/julia.webp" width={112} height={112} alt="" />;
}

function SessionTime({ start }: { start: number }) {
  const [seconds, set] = useState(() => Math.floor((Date.now() - start) / 1000));
  useEffect(() => {
    const timer = setInterval(() => set(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [start]);
  return (
    <div className="settings-group">
      <p>
        Sesi ini{" "}
        <span>
          {Math.floor(seconds / 60)} menit {seconds % 60} detik
        </span>
      </p>
    </div>
  );
}
export function Settings({
  projects,
  night,
  changeTheme,
  shut,
  start,
}: { projects: Project[]; shut: () => void; start: number } & ThemeProps) {
  const [pane, select] = useState<Pane>("profile");
  return (
    <div className="settings-grid">
      <nav aria-label="Pengaturan Sistem">
        <button
          className="account"
          onClick={() => select("profile")}
          aria-label={site.name}
          aria-pressed={pane === "profile"}
        >
          <Avatar />
          <span>
            <strong>{site.name}</strong>
            <small>{site.location}</small>
          </span>
        </button>
        {choices.map(([key, label]) => (
          <button
            key={key}
            onClick={() => select(key)}
            aria-pressed={pane === key}
            aria-label={label}
          >
            <i>
              <DesktopIcon name={key} />
            </i>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="setting-page" key={pane}>
        {pane === "profile" ? (
          <>
            <Avatar />
            <h2>{site.name}</h2>
            <a href={"mailto:" + site.email}>{site.email}</a>
            <div className="settings-group">
              <p>
                Lokasi<span>{site.location}</span>
              </p>
              <p>
                Saat ini
                <span>
                  {position} di {employer}
                </span>
              </p>
              <p>
                Bidang<span>{site.role}</span>
              </p>
              <a href="#pendidikan">
                Pendidikan <DesktopIcon name="right" />
              </a>
              <a href="#skill">
                Keahlian <DesktopIcon name="right" />
              </a>
            </div>
            <div className="settings-group">
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <DesktopIcon name="external" />
              </a>
              <a href={site.github} target="_blank" rel="noopener noreferrer">
                GitHub <DesktopIcon name="external" />
              </a>
              <a href="#cv">
                CV Julia <DesktopIcon name="right" />
              </a>
            </div>
          </>
        ) : (
          <>
            <h2>{choices.find(([key]) => key === pane)?.[1]}</h2>
            {pane === "night" && (
              <>
                <label className="sky-switch">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    value={Number(night)}
                    aria-label="Tampilan"
                    aria-valuetext={night ? "Gelap" : "Terang"}
                    onChange={(e) => changeTheme(!!e.target.valueAsNumber)}
                  />
                  <span>Terang</span>
                  <span>Gelap</span>
                </label>
                <div className="settings-group">
                  <button onClick={shut}>
                    <span className="mac-action">Tutup MacBook</span>
                    <span className="phone-action">Kembali ke meja</span>{" "}
                    <DesktopIcon name="down" />
                  </button>
                </div>
              </>
            )}
            {pane === "timer" && <SessionTime start={start} />}
            {pane === "storage" && (
              <div className="settings-group">
                <a href="#karya">
                  Proyek<span>{projects.length} karya</span>
                </a>
                <p>
                  Galeri
                  <span>{projects.reduce((count, p) => count + p.gallery.length, 0)} gambar</span>
                </p>
              </div>
            )}
            {pane === "lock" && (
              <div className="settings-group">
                <p>
                  Preferensi tampilan<span>Disimpan di browser ini</span>
                </p>
                <p>
                  Waktu layar<span>Hanya selama sesi ini</span>
                </p>
                <a href="#kontak">
                  Kontak publik <DesktopIcon name="right" />
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
