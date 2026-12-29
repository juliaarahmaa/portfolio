import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode, type PointerEvent } from "react";
import { employer, position, graduationSession } from "@/content/room";
import { Polaroid, type PrintSelection } from "./Polaroid";
import { TeaCup } from "./TeaCup";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function touchesMac(el: HTMLElement, box: DOMRect, gap: number) {
  return Array.from(el.parentElement!.querySelectorAll(".lid,.base,.phone-body")).some((plane) => {
    const b = plane.getBoundingClientRect();
    if (!b.width) return false;
    return (
      b.left - gap < box.right &&
      b.right + gap > box.left &&
      b.top - gap < box.bottom &&
      b.bottom + gap > box.top
    );
  });
}

type ItemProps = {
  name: string;
  label: string;
  children: ReactNode;
  activate?: (el: HTMLElement) => void;
  caption?: string;
};

function Item({ name, label, children, activate, caption }: ItemProps) {
  const [expanded, showCaption] = useState(false);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null>(null);
  const offset = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const ref = useRef<HTMLButtonElement>(null);

  function move(el: HTMLElement, x: number, y: number) {
    offset.current = { x, y };
    el.style.setProperty("--x", x + "px");
    el.style.setProperty("--y", y + "px");
  }
  useEffect(() => {
    function reset() {
      if (ref.current) move(ref.current, 0, 0);
    }
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const button = ref.current!;
    function hide(e: Event) {
      if (!button.contains(e.target as Node)) showCaption(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        showCaption(false);
      }
    }
    document.addEventListener("pointerdown", hide);
    document.addEventListener("focusin", hide);
    document.addEventListener("keydown", escape, true);
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", hide);
      document.removeEventListener("focusin", hide);
      document.removeEventListener("keydown", escape, true);
      window.removeEventListener("resize", hide);
    };
  }, [expanded]);
  function toggleCaption(el: HTMLElement) {
    const box = el.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const margin = el.querySelector(".jelly-note")!.getBoundingClientRect().width / 2 + 10;
    el.style.setProperty(
      "--caption-offset",
      Math.max(margin - center, Math.min(innerWidth - margin - center, 0)) + "px",
    );
    el.toggleAttribute("data-above", innerHeight - box.bottom < 68);
    showCaption((value) => !value);
  }

  function rebound(el: HTMLElement) {
    if (
      name.startsWith("instant") &&
      touchesMac(el, el.querySelector(".object")!.getBoundingClientRect(), el.offsetWidth * 0.3)
    ) {
      const { x, y } = offset.current;
      move(el, 0, 0);
      if (!reduced())
        el.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "none" }], {
          duration: 450,
          easing: "cubic-bezier(.16,.78,.22,1)",
        });
    }
  }
  function finish(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const el = e.currentTarget;
    el.removeAttribute("data-held");
    if (e.type !== "pointerup") {
      move(el, d.ox, d.oy);
      return;
    }
    el.style.removeProperty("--squeeze");
    el.style.removeProperty("--slant");
    if (name === "cube" && !reduced()) {
      el.querySelector(".glass")!.animate(
        [
          { transform: "scale(1.21,.74) rotate(-7deg)" },
          { transform: "scale(.89,1.18) rotate(6deg)" },
          { transform: "scale(1.1,.92) rotate(-4deg)" },
          { transform: "scale(.95,1.06) rotate(2deg)" },
          { transform: "scale(1.03,.97)" },
          { transform: "none" },
        ],
        { duration: 760, easing: "ease-out" },
      );
    }
    if (moved.current) rebound(el);
  }
  return (
    <button
      ref={ref}
      type="button"
      className={"prop " + name}
      aria-label={label}
      aria-expanded={caption ? expanded : undefined}
      aria-haspopup={name.startsWith("instant") ? "dialog" : undefined}
      aria-describedby="move-help"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        const el = e.currentTarget;
        if (name === "cube") {
          // A quick grab takes over the entrance, including its contact shadow.
          for (const animation of el.getAnimations({ subtree: true })) {
            if (
              animation instanceof CSSAnimation &&
              animation.animationName.startsWith("jelly-in-")
            )
              animation.finish();
          }
        }
        el.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          ox: offset.current.x,
          oy: offset.current.y,
        };
        moved.current = false;
        el.setAttribute("data-held", "");
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || e.pointerId !== d.id) return;
        const dx = e.clientX - d.x,
          dy = e.clientY - d.y;
        if (!moved.current && Math.hypot(dx, dy) < 5) return;
        if (expanded) showCaption(false);
        moved.current = true;
        const el = e.currentTarget;
        if (name === "cube") {
          el.style.setProperty(
            "--squeeze",
            String(Math.min(0.25, Math.hypot(e.movementX, e.movementY) * 0.012)),
          );
          el.style.setProperty("--slant", Math.max(-17, Math.min(17, -e.movementX * 1.4)) + "deg");
        }
        const rect = el.getBoundingClientRect();
        const x0 = rect.x - offset.current.x,
          y0 = rect.y - offset.current.y;
        move(
          el,
          Math.max(-x0, Math.min(innerWidth - rect.width - x0, d.ox + dx)),
          Math.max(-y0, Math.min(innerHeight - rect.height - y0, d.oy + dy)),
        );
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={finish}
      onClick={(e) => {
        if (e.detail === 0 || !moved.current) {
          if (caption) toggleCaption(e.currentTarget);
          else activate?.(e.currentTarget);
        }
        moved.current = false;
      }}
      onKeyDown={(e) => {
        const el = e.currentTarget;
        if (e.key === "Home") {
          showCaption(false);
          e.preventDefault();
          move(el, 0, 0);
          return;
        }
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        showCaption(false);
        const { x, y } = offset.current;
        const bounds = el.getBoundingClientRect();
        const dx = e.key === "ArrowLeft" ? -22 : e.key === "ArrowRight" ? 22 : 0;
        const dy = e.key === "ArrowUp" ? -22 : e.key === "ArrowDown" ? 22 : 0;
        move(
          el,
          x + Math.max(-bounds.x, Math.min(innerWidth - bounds.right, dx)),
          y + Math.max(-bounds.y, Math.min(innerHeight - bounds.bottom, dy)),
        );
        rebound(el);
      }}
    >
      <span className="object">{children}</span>
      {caption && (
        <span className="jelly-note" role="status">
          {expanded ? caption : ""}
        </span>
      )}
    </button>
  );
}

type Props = { onSpill: () => void; closed: boolean; disabled: boolean; restarting: boolean };
export function DeskProps({ onSpill, closed, disabled, restarting }: Props) {
  const [happy, smile] = useState(false);
  const [selection, select] = useState<PrintSelection | null>(null);
  useEffect(() => {
    if (!happy) return;
    const timer = setTimeout(() => smile(false), 2200);
    return () => clearTimeout(timer);
  }, [happy]);
  return (
    <>
      <span className="visually-hidden" id="move-help">
        Seret atau gunakan tombol panah untuk memindahkan. Tombol Home mengembalikan posisi.
      </span>
      <Item
        name="cow"
        label={happy ? "Sapi tersenyum" : "Buat sapi tersenyum"}
        activate={() => smile((v) => !v)}
      >
        <span className="calf" data-happy={happy}>
          <Image unoptimized loading="eager" width={520} height={566} src="/calf.webp" alt="" />
          <Image unoptimized width={520} height={566} src="/calf-smile.webp" alt="" />
          <i />
          <i />
          <i />
        </span>
      </Item>
      {graduationSession.prints.map((print, i) => (
        <Item
          key={print.src}
          name={"instant " + (i === 0 ? "first" : "second")}
          label={print.alt}
          activate={(trigger) => select({ print, trigger })}
        >
          <Image
            unoptimized
            loading="eager"
            width={print.width}
            height={1000}
            src={print.src}
            alt=""
          />
        </Item>
      ))}
      {selection && !disabled && <Polaroid {...selection} dismiss={() => select(null)} />}
      <TeaCup onSpill={onSpill} closed={closed} restarting={restarting} />
      <Item
        name="cube"
        label={employer + ", pekerjaan Julia saat ini"}
        caption={position + " di " + employer}
      >
        <span className="glass">
          <i />
          <i />
          <i />
          <b />
          <Image unoptimized loading="eager" width={225} height={225} src="/kika.svg" alt="" />
        </span>
      </Item>
      <span role="status" className="visually-hidden">
        {happy ? "Sapinya tersenyum!" : ""}
      </span>
    </>
  );
}
