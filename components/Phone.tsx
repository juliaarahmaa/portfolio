import { useRef } from "react";
import { site } from "@/lib/site";
import { Clock, Battery, DesktopIcon, AppArt, type MacApp } from "./DesktopArt";
import { BootScreen } from "./Hero";
import { SocialIcon } from "./SocialIcon";

export const isPhone = () =>
  typeof window !== "undefined" && matchMedia("(max-width: 700px)").matches;
const apps = [
  ["contacts", "Julia"],
  ["photos", "Foto"],
  ["finder", "Berkas"],
  ["browser", "Safari"],
  ["notes", "Catatan"],
  ["mail", "Kontak"],
  ["settings", "Pengaturan"],
] as const;
type HomeProps = {
  open?: (app: MacApp) => void;
  leave?: () => void;
  cv?: () => void;
  active?: boolean;
};
function PhoneHome({ open, leave, cv, active }: HomeProps) {
  const Tile = open ? "button" : "span";
  const Link = open ? "a" : "span";
  return (
    <>
      <span className="ios-wall" aria-hidden="true">
        <i className="checks" />
        <i className="film" />
        <i className="ios-photo" />
        <i className="ios-leaf" />
      </span>
      <span className="ios-status">
        <Clock />
        <Tile className="island" aria-label="Kembali ke meja" onClick={leave}>
          <i />
        </Tile>
        <span className="ios-signal">
          <svg viewBox="0 0 24 14" aria-hidden="true" fill="currentColor">
            {[0, 1, 2, 3].map((n) => (
              <rect key={n} x={n * 6} y={9 - n * 3} width="4.5" height={5 + n * 3} rx="1" />
            ))}
          </svg>
          <DesktopIcon name="wifi" />
          <Battery />
        </span>
      </span>
      <span className="ios-icons" inert={active}>
        <Tile className="ios-widget" onClick={() => open?.("contacts")}>
          <strong>{site.name}</strong>
          <span>
            {site.role} · {site.location.split(",")[0]}
          </span>
          <span>
            Tentang saya <DesktopIcon name="right" />
          </span>
        </Tile>
        <span className="ios-apps">
          {apps.map(([key, label]) => (
            <Tile
              className="ios-tile"
              key={key}
              onClick={() => open?.(key)}
              data-icon={open ? key : undefined}
            >
              {key === "finder" ? (
                <i className="dock-art ios-files">
                  <i className="folder-icon" />
                </i>
              ) : (
                <AppArt app={key} />
              )}
              <span>{label}</span>
            </Tile>
          ))}
        </span>
        <span className="ios-dock">
          <Link
            href={open ? site.linkedin : undefined}
            aria-label="LinkedIn"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="dock-art ios-linkedin">
              <SocialIcon site="linkedin" />
            </i>
          </Link>
          <Link href={open ? "mailto:" + site.email : undefined} aria-label="Email">
            <AppArt app="mail" />
          </Link>
          <Tile onClick={cv} aria-label="CV Julia">
            <i className="dock-art ios-resume">
              <DesktopIcon name="document" />
              <b>CV</b>
            </i>
          </Tile>
          <Link
            href={open ? site.github : undefined}
            aria-label="GitHub"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="dock-art ios-github">
              <SocialIcon site="github" />
            </i>
          </Link>
        </span>
      </span>
    </>
  );
}
export function Phone({ onOpen, restarting }: { onOpen: () => void; restarting: boolean }) {
  return (
    <div className="phone-stand">
      <button
        type="button"
        className="phone-body"
        aria-label="Buka iPhone Julia"
        aria-busy={restarting}
        aria-controls="mac-desktop"
        onClick={onOpen}
      />
      <span className="phone-panel" aria-hidden="true">
        <PhoneHome />
        {restarting && <BootScreen />}
      </span>
    </div>
  );
}
export function PhoneScreen({
  open,
  leave,
  home,
  cv,
  active,
}: Required<HomeProps> & { home: () => void }) {
  const start = useRef<number | null>(null);
  const swiped = useRef(false);
  const exit = active ? home : leave;
  return (
    <>
      <div className="ios-screen">
        <PhoneHome open={open} leave={leave} active={active} cv={cv} />
      </div>
      <button
        className="ios-home"
        aria-label={active ? "Kembali ke layar utama" : "Kembali ke meja"}
        onPointerDown={(e) => {
          swiped.current = false;
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (start.current === null || matchMedia("(prefers-reduced-motion:reduce)").matches)
            return;
          const dy = Math.max(0, start.current - e.clientY);
          e.currentTarget.parentElement!.style.setProperty(
            "--swipe",
            String(Math.min(1, dy / 140)),
          );
        }}
        onPointerCancel={(e) => {
          start.current = null;
          e.currentTarget.parentElement!.style.removeProperty("--swipe");
        }}
        onPointerUp={(e) => {
          const desktop = e.currentTarget.parentElement!;
          const app = desktop.querySelector<HTMLElement>(".mac-window[data-front=true]");
          const progress = desktop.style.getPropertyValue("--swipe");
          desktop.style.removeProperty("--swipe");
          if (start.current !== null && start.current - e.clientY > 32) {
            if (app && progress) app.dataset.pull = progress;
            swiped.current = true;
            exit();
          }
          start.current = null;
        }}
        onClick={(e) => {
          if (!e.detail || !swiped.current) exit();
          swiped.current = false;
        }}
      >
        <i />
      </button>
    </>
  );
}
