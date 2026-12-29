import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { isPhone } from "./Phone";
import { DesktopIcon, type MacApp } from "./DesktopArt";

export type WindowState = { app: MacApp; mode: "open" | "mini" | "closing" };
type Props = {
  state: WindowState;
  title: string;
  front: boolean;
  layer: number;
  children: ReactNode;
  raise: () => void;
  onMode: (mode: WindowState["mode"]) => void;
  remove: () => void;
};

export function MacWindow({ state, title, front, layer, children, raise, onMode, remove }: Props) {
  const frame = useRef<HTMLElement>(null);
  const [maximized, maximize] = useState(false);
  const onClosed = useRef(remove);
  const drag = useRef<{ id: number; x: number; y: number; left: number; top: number } | null>(null);
  const prior = useRef<WindowState["mode"] | null>(null);
  const { app, mode } = state;
  useLayoutEffect(() => {
    onClosed.current = remove;
  });
  useLayoutEffect(() => {
    const el = frame.current!;
    if (mode === "open" && el.closest(".workspace[inert]")) {
      prior.current = mode;
      return;
    }
    const previous = prior.current;
    const phone = isPhone();
    const dock = el.parentElement!.querySelector<HTMLButtonElement>(
      phone ? '[data-icon="' + app + '"]' : '[data-dock="' + app + '"]',
    );
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = el.getBoundingClientRect();
    const target = dock?.getBoundingClientRect();
    const minimized = phone || mode === "mini" || previous === "mini";
    const small =
      target && minimized
        ? {
            transform:
              "translate(" +
              (target.left + target.width / 2 - rect.left - rect.width / 2) +
              "px," +
              (target.top + target.height / 2 - rect.top - rect.height / 2) +
              "px) scale(.06,.05)",
            opacity: 0,
          }
        : {
            transform: mode === "closing" ? "scale(.95)" : "translateY(10px) scale(.92)",
            opacity: 0,
          };
    const pull = Number(el.dataset.pull) || 0;
    delete el.dataset.pull;
    const normal =
      pull && mode !== "open"
        ? {
            transform: "translateY(" + -44 * pull + "px) scale(" + (1 - 0.15 * pull) + ")",
            borderRadius: "38px",
            opacity: 1,
          }
        : { transform: "none", opacity: 1 };
    const frames: Keyframe[] = [normal];
    if (target && minimized && !phone) {
      const dx = target.left + target.width / 2 - rect.left - rect.width / 2;
      const dy = target.top + target.height / 2 - rect.top - rect.height / 2;
      frames.push({
        transform: "translate(" + dx * 0.46 + "px," + dy * 0.46 + "px) scale(.42,.64)",
        opacity: 0.98,
      });
    }
    if (phone && target) {
      const icon = dock!.querySelector("i")!.getBoundingClientRect();
      const dx = icon.x + icon.width / 2 - rect.x - rect.width / 2;
      const dy = icon.y + icon.height / 2 - rect.y - rect.height / 2;
      frames.push({
        transform: "translate(" + dx * 0.69 + "px," + dy * 0.69 + "px) scale(.4,.36)",
        borderRadius: "52px",
        opacity: 1,
        offset: 0.63,
      });
      frames.push({
        transform:
          "translate(" +
          dx +
          "px," +
          dy +
          "px) scale(" +
          icon.width / rect.width +
          "," +
          icon.height / rect.height +
          ")",
        opacity: 0,
        borderRadius: "22%",
      });
    } else frames.push(small);
    const entering = mode === "open";
    if (entering) el.focus({ preventScroll: true });
    else if (el.contains(document.activeElement) || document.activeElement === document.body)
      dock?.focus({ preventScroll: true });
    const animation = el.animate(entering ? frames.reverse() : frames, {
      duration: motion
        ? phone
          ? entering
            ? 440
            : 365
          : minimized
            ? 355
            : entering
              ? 265
              : 165
        : 1,
      easing: entering ? "cubic-bezier(.17,.79,.17,1)" : "cubic-bezier(.38,0,.6,1)",
      fill: "both",
    });
    animation.onfinish = () => {
      prior.current = mode;
      if (mode === "closing") onClosed.current();
      else if (entering) animation.cancel();
    };
    return () => {
      animation.onfinish = null;
      animation.cancel();
    };
  }, [mode, app]);
  useLayoutEffect(() => {
    const el = frame.current!;
    function reset() {
      el.style.removeProperty("left");
      el.style.removeProperty("top");
    }
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);
  function place(x: number, y: number) {
    const el = frame.current!;
    const desktop = el.parentElement!;
    const bar = desktop.querySelector("header")!.offsetHeight;
    el.style.left = Math.min(desktop.clientWidth - 132, Math.max(110 - el.offsetWidth, x)) + "px";
    el.style.top = Math.max(bar, Math.min(desktop.clientHeight - 104, y)) + "px";
  }
  function handleDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    if (!front) raise();
    if (isPhone()) return;
    if (
      maximized ||
      !(e.target instanceof Element) ||
      !e.target.closest(".handle,.filebar,.window-controls") ||
      e.target.closest("button,a,input,select")
    )
      return;
    const el = frame.current!;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: el.offsetLeft,
      top: el.offsetTop,
    };
    e.target.setPointerCapture(e.pointerId);
    el.setAttribute("data-moving", "");
  }
  function end() {
    drag.current = null;
    frame.current?.removeAttribute("data-moving");
  }
  function toggle() {
    if (isPhone()) return;
    if (!maximized) {
      const el = frame.current!;
      el.style.left = el.offsetLeft + "px";
      el.style.top = el.offsetTop + "px";
    }
    maximize(!maximized);
  }
  return (
    <section
      className="mac-window"
      aria-label={title}
      ref={frame}
      data-app={app}
      data-front={front}
      data-state={mode}
      data-zoom={maximized}
      tabIndex={-1}
      inert={mode !== "open"}
      style={{ zIndex: layer + 2 }}
      onFocusCapture={() => {
        if (!front && mode === "open") raise();
      }}
      onPointerDownCapture={handleDown}
      onDoubleClick={(e) => {
        if (
          e.target instanceof Element &&
          e.target.closest(".handle,.filebar,.window-controls") &&
          !e.target.closest("button,a,input,select")
        )
          toggle();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        place(d.left + e.clientX - d.x, d.top + e.clientY - d.y);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onKeyDown={(e) => {
        if (e.altKey && e.key.startsWith("Arrow") && !maximized && !isPhone()) {
          e.preventDefault();
          e.stopPropagation();
          const el = frame.current!;
          place(
            el.offsetLeft + (e.key === "ArrowRight" ? 20 : e.key === "ArrowLeft" ? -20 : 0),
            el.offsetTop + (e.key === "ArrowDown" ? 20 : e.key === "ArrowUp" ? -20 : 0),
          );
        }
      }}
    >
      <div className="window-controls">
        <button type="button" aria-label="Tutup jendela" onClick={() => onMode("closing")}>
          <i>
            <DesktopIcon name="close" />
          </i>
        </button>
        <button type="button" aria-label="Kecilkan ke Dock" onClick={() => onMode("mini")}>
          <i>
            <DesktopIcon name="minimize" />
          </i>
        </button>
        <button
          type="button"
          aria-label={maximized ? "Kembalikan ukuran jendela" : "Perbesar jendela"}
          aria-pressed={maximized}
          onClick={toggle}
        >
          <i>
            <DesktopIcon name="expand" />
          </i>
        </button>
      </div>
      {children}
    </section>
  );
}
