import Image from "next/image";
import { AppleMark, Battery, Clock, DesktopIcon, DockArt } from "./DesktopArt";
import { site } from "@/lib/site";

// Identical paper layers in both views keep the zoom anchored to Julia's portrait.
export function Wallpaper() {
  return (
    <span className="wallpaper" aria-hidden="true">
      <span className="collage">
        <i className="checks" />
        <i className="postcard" />
        <i className="film" />
        <span className="cutout">
          <Image
            unoptimized
            src="/julia.webp"
            width="563"
            height="1000"
            alt=""
            loading="eager"
            fetchPriority="high"
          />
        </span>
        <svg viewBox="0 0 1000 650" preserveAspectRatio="none" className="doodles">
          <g
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m99 221-27-19m61-9-10-36m49 19 7-22M787 468c59 24 126 21 127-3 1-29-42 12-23 34 18 22 71 10 123-13" />
            <path d="M37 379q42-4 43-52 0 48 36 50-39 6-40 47-1-42-39-45ZM652 81q1 40 31 38-30 4-31 35-7-35-32-36 29-1 32-37Z" />
          </g>
          <g transform="translate(390 486) rotate(-17)">
            {Array.from({ length: 9 }, (_, i) => (
              <ellipse
                key={i}
                fill="currentColor"
                rx="16"
                ry="37"
                cy="-36"
                transform={"rotate(" + 40 * i + ")"}
              />
            ))}
            <circle r="23" className="pollen" />
          </g>
          <g transform="translate(397 180) rotate(-16)" fill="var(--clover)">
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                transform={"rotate(" + a + ")"}
                d="M0 0C-40-30-16-47 0-34 14-47 39-30 0 0Z"
              />
            ))}
            <path d="M0 0q-18 34-48 37 35-8 44-40Z" />
          </g>
        </svg>
        <span className="signature">
          <b>{site.name}</b>
          <span>{site.role}</span>
        </span>
      </span>
    </span>
  );
}

function Keyboard() {
  return (
    <span className="base" aria-hidden="true">
      <span className="key-bed" />
      <i className="trackpad" />
      <i className="deck-light" />
      <i className="lip" />
    </span>
  );
}

export function Hero({
  closed,
  onOpen,
  restarting,
}: {
  closed: boolean;
  onOpen: () => void;
  restarting: boolean;
}) {
  return (
    <div className="rig">
      <button
        className="machine"
        type="button"
        aria-label={
          closed
            ? "Buka kembali MacBook"
            : "Buka desktop Julia Rahma Utami, Graphic & Social Media Designer"
        }
        aria-controls="mac-desktop"
        aria-disabled={restarting}
        aria-busy={restarting}
        onClick={onOpen}
      >
        <Keyboard />
        <span className="lid" aria-hidden="true">
          <span className="lid-cover">
            <AppleMark />
          </span>
          <span className="bezel">
            <span className="lcd">
              <Wallpaper />
              <span className="mini-bar">
                <AppleMark /> <b>Julia</b>
                <span>LinkedIn</span>
                <span>GitHub</span>
                <span>Email</span>
                <Battery />
                <DesktopIcon name="wifi" />
                <Clock />
              </span>
              <span className="mini-apps">
                <DockArt />
              </span>
              <i className="screen-light" />
              {restarting && <BootScreen />}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

export function BootScreen() {
  return (
    <>
      <i className="fault" />
      <span className="boot-screen">
        <span className="boot-mark">
          <AppleMark />
          <i />
        </span>
      </span>
    </>
  );
}
