import { useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { isPhone } from "./Phone";
import { DesktopIcon, type MacApp } from "./DesktopArt";

export type WindowState = { app: MacApp; mode: "open" | "mini" | "closing"; origin?: DOMRect };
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
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    left: number;
    top: number;
    size?: { width: number; height: number; right: number; bottom: number };
  } | null>(null);
  const prior = useRef<WindowState["mode"] | null>(null);
  const { app, mode, origin } = state;
  useLayoutEffect(() => {
    onClosed.current = remove;
  });
  useLayoutEffect(() => {
    const el = frame.current!;
    const previous = prior.current;
    const phone = isPhone();
    const dock = el
      .closest<HTMLElement>(".desktop")!
      .querySelector<HTMLButtonElement>(
        phone ? '[data-icon="' + app + '"]' : '[data-dock="' + app + '"]',
      );
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rect = el.getBoundingClientRect();
    const target = dock?.getBoundingClientRect();
    const introduce = app === "contacts" && mode === "open" && !previous && !phone && !!target;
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
    if (introduce && target) {
      // Rise from the Contacts icon once the camera has settled on the display.
      const dx = target.left + target.width / 2 - rect.left - rect.width / 2;
      const dy = target.top + target.height / 2 - rect.top - rect.height / 2;
      frames.push(
        {
          transform: "translate(" + dx * 0.14 + "px," + dy * 0.17 + "px) scale(.84)",
          opacity: 1,
          offset: 0.58,
        },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.11)", opacity: 0, offset: 0 },
      );
    } else if (phone && mode === "open" && origin) {
      const dx = origin.x + origin.width / 2 - rect.x - rect.width / 2;
      const dy = origin.y + origin.height / 2 - rect.y - rect.height / 2;
      frames.push({
        transform: `translate(${dx}px,${dy}px) scale(${origin.width / rect.width},${origin.height / rect.height})`,
        opacity: 1,
        borderRadius: "32px",
      });
    } else if (phone && target) {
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
      delay: motion && introduce ? 110 : 0,
      duration: motion
        ? introduce
          ? 540
          : phone
            ? entering
              ? 440
              : 365
            : minimized
              ? 355
              : entering
                ? 265
                : 165
        : 1,
      easing: introduce
        ? "cubic-bezier(.21,.78,.25,1)"
        : entering
          ? "cubic-bezier(.17,.79,.17,1)"
          : "cubic-bezier(.38,0,.6,1)",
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
  }, [mode, app, origin]);
  useLayoutEffect(() => {
    const el = frame.current!;
    function reset() {
      end();
      el.style.removeProperty("--resized-w");
      el.style.removeProperty("--resized-h");
      el.style.removeProperty("left");
      el.style.removeProperty("top");
    }
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);
  function place(x: number, y: number) {
    const el = frame.current!;
    const desktop = el.closest<HTMLElement>(".desktop")!;
    const bar = desktop.querySelector("header")!.offsetHeight;
    const floor =
      desktop.querySelector<HTMLElement>(".app-dock")!.offsetTop || desktop.clientHeight;
    el.style.left = Math.max(0, Math.min(desktop.clientWidth - el.offsetWidth, x)) + "px";
    el.style.top = Math.max(bar, Math.min(floor - el.offsetHeight - 3, y)) + "px";
  }
  function bounds() {
    const el = frame.current!,
      desktop = el.closest<HTMLElement>(".desktop")!;
    const floor =
      desktop.querySelector<HTMLElement>(".app-dock")!.offsetTop || desktop.clientHeight;
    return {
      width: el.offsetWidth,
      height: el.offsetHeight,
      right: desktop.clientWidth - el.offsetLeft - 3,
      bottom: floor - el.offsetTop - 3,
    };
  }
  function resize(size: ReturnType<typeof bounds>, dx: number, dy: number) {
    const el = frame.current!;
    // Keep the top left anchored when switching from centered to manual sizing.
    const minWidth = app === "notes" ? 580 : app === "contacts" || app === "mail" ? 340 : 420;
    el.style.setProperty(
      "--resized-w",
      Math.min(size.right, Math.max(minWidth, size.width + dx)) + "px",
    );
    el.style.setProperty(
      "--resized-h",
      Math.min(size.bottom, Math.max(280, size.height + dy)) + "px",
    );
  }
  function handleDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    if (!front) raise();
    if (isPhone()) return;
    const grip = e.target instanceof Element && e.target.closest(".window-grip");
    if (
      maximized ||
      !(e.target instanceof Element) ||
      (!grip &&
        (!e.target.closest(".handle,.filebar,.window-controls") ||
          e.target.closest("button,a,input,select,.format-panel")))
    )
      return;
    const el = frame.current!;
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: el.offsetLeft,
      top: el.offsetTop,
      size: grip ? bounds() : undefined,
    };
    if (grip) {
      e.preventDefault();
      el.style.left = drag.current.left + "px";
      el.style.top = drag.current.top + "px";
    }
    const capture = grip ? el : e.target;
    capture.setPointerCapture(e.pointerId);
    el.setAttribute("data-moving", "");
  }
  function end() {
    if (!drag.current) return;
    // Commit the last pointer sample before restoring maximize transitions.
    if (drag.current.size) void frame.current?.offsetWidth;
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
      onDragStartCapture={(e) => {
        if (drag.current) e.preventDefault();
      }}
      onDoubleClick={(e) => {
        if (
          e.target instanceof Element &&
          e.target.closest(".handle,.filebar,.window-controls") &&
          !e.target.closest("button,a,input,select,.format-panel")
        )
          toggle();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || d.id !== e.pointerId) return;
        if (d.size) resize(d.size, e.clientX - d.x, e.clientY - d.y);
        else place(d.left + e.clientX - d.x, d.top + e.clientY - d.y);
      }}
      onPointerUp={(event) => {
        const current = drag.current;
        if (!current || current.id !== event.pointerId) return;
        if (current.size)
          resize(current.size, event.clientX - current.x, event.clientY - current.y);
        end();
      }}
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
      {!maximized && (
        <button
          type="button"
          className="window-grip"
          draggable={false}
          aria-label="Ubah ukuran jendela"
          title="Seret atau gunakan tombol panah untuk mengubah ukuran"
          onKeyDown={(e) => {
            if (!e.key.startsWith("Arrow") || isPhone()) return;
            e.preventDefault();
            e.stopPropagation();
            const el = frame.current!;
            el.style.left = el.offsetLeft + "px";
            el.style.top = el.offsetTop + "px";
            const step = e.shiftKey ? 48 : 16;
            resize(
              bounds(),
              e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0,
              e.key === "ArrowDown" ? step : e.key === "ArrowUp" ? -step : 0,
            );
          }}
        >
          <svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
            <path
              d="M3 14 14 3M8 14l6-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </section>
  );
}
