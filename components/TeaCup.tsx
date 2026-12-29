import Image from "next/image";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { releaseCup, type CupMotion } from "@/lib/spill";

// The ink, seal and straw are separate from the unbranded photograph.
function CupArt() {
  return (
    <>
      <span className="cup-paper">
        <Image unoptimized loading="eager" width={760} height={506} src="/paper-cup.webp" alt="" />
      </span>
      <span className="tea-seal" />
      <span className="straw" />
      <svg className="tea-ink" aria-hidden="true" viewBox="0 0 120 170" fill="currentColor">
        <g transform="rotate(3 60 55)">
          <text textAnchor="middle" x="60" y="52" textLength="74" lengthAdjust="spacingAndGlyphs">
            Teazzi
          </text>
          <text textAnchor="middle" x="61" y="62" textLength="44" lengthAdjust="spacingAndGlyphs">
            {" TEA SHOP"}
          </text>
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="1.15">
          <path d="M13 128q21-14 36-16l19-13q9-3 13-19M30 118l3-17 13-19m14 21 20 10 24-2M14 133q30-29 59-19M18 149q10-9 19-29" />
        </g>
        {[
          [28, 121, 7],
          [33, 100, 9],
          [50, 110, 6],
          [42, 89, 4],
          [83, 85, 5],
          [82, 112, 9],
          [65, 105, 5],
          [97, 108, 5],
          [28, 135, 4],
          [54, 121, 5],
          [46, 95, 4],
        ].map(([x, y, r], i) => (
          <g key={i} transform={"translate(" + x + " " + y + ") rotate(" + i * 13 + ")"}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <ellipse
                key={angle}
                cx="0"
                cy={-r * 0.72}
                rx={r * 0.48}
                ry={r * 0.7}
                transform={"rotate(" + angle + ")"}
              />
            ))}
            <circle fill="white" r={r * 0.32} />
          </g>
        ))}
        <path d="M20 154Q55 170 100 154L99 157Q56 173 20 157Z" />
      </svg>
    </>
  );
}

type Props = { onSpill: () => void; closed: boolean; restarting: boolean };
const origin = { x: 0, y: 0, lift: 0 };
export function TeaCup({ onSpill, closed, restarting }: Props) {
  const cup = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const position = useRef(origin);
  const [landed, setLanded] = useState(false);
  const motion = useRef<CupMotion | null>(null);
  const released = useRef(false);
  const landing = useRef({ x: 0, y: 0 });
  const drag = useRef<{
    id: number;
    start: typeof origin;
    x: number;
    y: number;
    lastX: number;
    time: number;
    speed: number;
  } | null>(null);
  function move(x: number, y: number, lift: number) {
    const el = cup.current!;
    const box = el.getBoundingClientRect();
    const left = box.left - position.current.x;
    const top = box.top - position.current.y;
    x = Math.max(-left, Math.min(x, innerWidth - box.width - left));
    y = Math.max(0, Math.min(y, innerHeight - top - box.height - 12));
    lift = Math.max(0, Math.min(lift, top + y));
    position.current = { x, y, lift };
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
    el.style.setProperty("--air", lift + "px");
    el.style.setProperty("--rise", String(Math.min(1, lift / box.height)));
  }
  useEffect(() => {
    function resize() {
      const el = cup.current!;
      if (motion.current?.tipped) {
        const width = el.parentElement!.offsetWidth;
        move(landing.current.x * width, landing.current.y * width, 0);
        motion.current.resize();
      } else {
        motion.current?.cancel();
        move(0, 0, 0);
      }
      el.removeAttribute("data-held");
      drag.current = null;
    }
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      motion.current?.cancel();
    };
  }, []);
  function reset() {
    motion.current?.cancel();
    motion.current = null;
    setLanded(false);
    move(0, 0, 0);
  }
  function drop(speed: number) {
    const el = cup.current!;
    const { lift } = position.current;
    if (!lift) return;
    motion.current?.cancel();
    // Store the drop point in desk units so a viewport resize cannot reset it.
    const width = el.parentElement!.offsetWidth || 1;
    landing.current = { x: position.current.x / width, y: position.current.y / width };
    motion.current = releaseCup(el, canvas.current!, speed, lift, closed ? null : onSpill, () =>
      setLanded(true),
    );
    position.current.lift = 0;
    el.style.setProperty("--air", "0px");
    el.style.setProperty("--rise", "0");
  }
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.removeAttribute("data-held");
    if (e.type !== "pointerup") move(d.start.x, d.start.y, d.start.lift);
    else {
      released.current = position.current.lift > 0;
      drop(e.timeStamp - d.time < 95 ? d.speed : 0);
    }
  }
  return (
    <>
      <button
        className="prop cup"
        type="button"
        ref={cup}
        aria-label={
          landed ? "Tegakkan kembali gelas Teazzi Tea Shop" : "Angkat gelas Teazzi Tea Shop"
        }
        aria-describedby="tea-help"
        onPointerDown={(e) => {
          released.current = false;
          if (
            !e.isPrimary ||
            e.button !== 0 ||
            landed ||
            restarting ||
            e.currentTarget.hasAttribute("data-falling")
          )
            return;
          const el = e.currentTarget;
          el.setPointerCapture(e.pointerId);
          el.setAttribute("data-held", "");
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            start: position.current,
            lastX: e.clientX,
            speed: 0,
            time: e.timeStamp,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || e.pointerId !== d.id) return;
          const dy = e.clientY - d.y;
          d.speed =
            0.55 * d.speed + (0.45 * (e.clientX - d.lastX)) / Math.max(8, e.timeStamp - d.time);
          d.time = e.timeStamp;
          d.lastX = e.clientX;
          move(
            d.start.x + e.clientX - d.x,
            d.start.y + Math.max(0, dy - d.start.lift),
            d.start.lift - dy,
          );
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onClick={(e) => {
          if (e.currentTarget.hasAttribute("data-falling")) return;
          if (e.detail && released.current) return;
          if (landed) reset();
          else if (!e.detail && !drag.current) drop(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Home") {
            e.preventDefault();
            reset();
            return;
          }
          if (
            landed ||
            restarting ||
            e.currentTarget.hasAttribute("data-falling") ||
            !e.key.startsWith("Arrow")
          )
            return;
          e.preventDefault();
          const { x, y, lift } = position.current;
          const step = e.currentTarget.offsetHeight * 0.13;
          move(
            x + (e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0),
            y,
            lift + (e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0),
          );
        }}
      >
        <span className="object">
          <CupArt />
        </span>
        <canvas className="splash" ref={canvas} aria-hidden="true" />
      </button>
      <span className="visually-hidden" id="tea-help">
        {landed
          ? "Ketuk gelas untuk mengembalikannya ke posisi semula."
          : "Seret ke atas untuk mengangkat. Dengan papan ketik, gunakan panah lalu Enter untuk melepaskan. Home untuk mengatur ulang."}
      </span>
    </>
  );
}
