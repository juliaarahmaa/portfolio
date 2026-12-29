"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";
import { createDeskCamera } from "@/lib/desk-camera";
import { exploreHint, sections, type Destination } from "@/content/room";
import { site } from "@/lib/site";
import { type Project } from "@/lib/types";
import { Hero, Wallpaper } from "./Hero";
import { Phone, isPhone } from "./Phone";
import { Projects } from "./Projects";
import { DeskProps } from "./DeskProps";
import { Clover } from "./Clover";

const recovery = {
  fault: { next: "off", duration: 320 },
  off: { next: "booting", duration: 850 },
  booting: { next: "waking", duration: 2600 },
  waking: { next: "on", duration: 520 },
} as const;
type Power = "on" | keyof typeof recovery;
type View = Destination | "desktop" | "";
export type Panels = Record<Exclude<Destination, "karya">, ReactNode>;
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Room({ projects, panels }: { projects: Project[]; panels: Panels }) {
  const [ready, prepare] = useState(false);
  const [view, setView] = useState<View>("");
  const [night, setNight] = useState(false);
  function changeTheme(value: boolean) {
    setNight(value);
    try {
      localStorage.setItem("julia-appearance", value ? "dark" : "light");
    } catch {
      /* Private browsers may disable storage. */
    }
  }
  function resetCamera() {
    const table = main.current?.querySelector<HTMLElement>(".table");
    table?.style.removeProperty("--px");
    table?.style.removeProperty("--py");
  }
  const [closed, fold] = useState(false);
  const [power, setPower] = useState<Power>("on");
  const spilling = power !== "on";
  useEffect(() => {
    if (power === "on") return;
    const { next, duration } = recovery[power];
    const id = window.setTimeout(() => setPower(next), duration);
    return () => clearTimeout(id);
  }, [power]);
  const main = useRef<HTMLElement>(null);
  const desk = useRef<HTMLElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const camera = useRef<ReturnType<typeof createDeskCamera> | null>(null);
  const entryOrigin = useRef<DOMRect | null>(null);
  const entryAnimation = useRef<Animation | null>(null);
  const wasFocused = useRef(false);
  const swipe = useRef<{ id: number; x: number; y: number; lastY: number; zoom: boolean } | null>(
    null,
  );
  const swiped = useRef(false);
  const focused = !!view;

  function screenBox() {
    return (
      main.current
        ?.querySelector<HTMLElement>(isPhone() ? ".phone-panel" : ".lcd")
        ?.getBoundingClientRect() ?? null
    );
  }

  function leave() {
    history.replaceState(history.state, "", location.pathname + location.search);
    resetCamera();
    setView("");
  }
  useEffect(() => {
    function sync() {
      const hash = location.hash.slice(1);
      const next = sections.find((s) => s === hash) ?? (hash === "desktop" ? "desktop" : "");
      if (next) {
        fold(false);
        prepare(true);
      }
      setView(next);
    }
    let dark = matchMedia("(prefers-color-scheme: dark)").matches;
    try {
      const saved = localStorage.getItem("julia-appearance");
      if (saved) dark = saved === "dark";
    } catch {}
    const appearance = requestAnimationFrame(() => setNight(dark));
    sync();

    window.addEventListener("hashchange", sync);
    return () => {
      cancelAnimationFrame(appearance);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  useLayoutEffect(() => {
    const controller = createDeskCamera(main.current!, () => prepare(true));
    camera.current = controller;
    return () => {
      controller.destroy();
      camera.current = null;
      entryAnimation.current?.cancel();
      entryAnimation.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    const surface = desk.current!;
    function animateCamera(origin: DOMRect | null, enter: boolean) {
      entryAnimation.current?.cancel();
      if (reduce() || !origin?.width || !origin.height) return;
      const box = surface.getBoundingClientRect();
      const start = {
        transform: `translate(${origin.x - box.x}px,${origin.y - box.y}px) scale(${origin.width / box.width},${origin.height / box.height})`,
        borderRadius: isPhone() ? "16% / 7.4%" : "12px",
        visibility: "visible",
      };
      const end = { transform: "none", borderRadius: "0px", visibility: "visible" };
      const animation = surface.animate(enter ? [start, end] : [end, start], {
        duration: enter ? 590 : 445,
        easing: enter ? "cubic-bezier(.24,.76,.18,1)" : "cubic-bezier(.32,.04,.14,1)",
        fill: "both",
      });
      entryAnimation.current = animation;
      animation.onfinish = () => {
        if (entryAnimation.current === animation) entryAnimation.current = null;
        animation.cancel();
      };
    }

    const machine = main.current!.querySelector<HTMLButtonElement>(
      isPhone() ? ".phone-body" : ".machine",
    )!;
    if (focused) {
      camera.current?.clear();
      if (!wasFocused.current && isPhone()) {
        const origin = entryOrigin.current ?? screenBox();
        entryOrigin.current = null;
        animateCamera(origin, true);
      }
      const trigger = document.activeElement;
      lastTrigger.current =
        trigger instanceof HTMLElement && trigger.closest(".scene") ? trigger : machine;
      (surface.querySelector<HTMLElement>('.mac-window[data-front="true"]') ?? surface).focus({
        preventScroll: true,
      });
    } else {
      entryAnimation.current?.cancel();
      entryAnimation.current = null;
      entryOrigin.current = null;
      if (!lastTrigger.current) {
        wasFocused.current = false;
        return;
      }
      if (main.current?.dataset.closed !== "true") {
        if (isPhone()) animateCamera(screenBox(), false);
        else camera.current?.exit();
      }
      lastTrigger.current?.focus({ preventScroll: true });
      lastTrigger.current = null;
    }
    wasFocused.current = focused;
  }, [focused]);

  function handlePointer(e: PointerEvent<HTMLElement>) {
    const gesture = swipe.current;
    if (gesture && gesture.id === e.pointerId && e.pointerType === "touch" && !focused) {
      const dy = gesture.y - e.clientY;
      if (
        !gesture.zoom &&
        (dy > 9 || (camera.current?.active && dy < -9)) &&
        Math.abs(dy) > Math.abs(gesture.x - e.clientX)
      )
        gesture.zoom = true;
      if (gesture.zoom) {
        camera.current?.touch(gesture.lastY - e.clientY);
        gesture.lastY = e.clientY;
        return;
      }
    }
    if (
      camera.current?.active ||
      focused ||
      spilling ||
      e.pointerType !== "mouse" ||
      e.buttons ||
      reduce() ||
      main.current?.querySelector("dialog[open], .cup[data-falling]")
    )
      return;
    const table = main.current!.querySelector<HTMLElement>(".table")!;
    table.style.setProperty("--px", String((e.clientX / innerWidth) * 2 - 1));
    table.style.setProperty("--py", String((e.clientY / innerHeight) * 2 - 1));
  }
  function startSwipe(e: PointerEvent<HTMLElement>) {
    if (!e.isPrimary || e.button !== 0 || isPhone()) return;
    swiped.current = false;
    const target = e.target as Element;
    if (
      closed ||
      spilling ||
      target.closest(".mac-window,.app-dock,.prop,.menu-bar,.pendant") ||
      (!focused && e.pointerType !== "touch" && !target.closest(".machine"))
    )
      return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, lastY: e.clientY, zoom: false };
  }
  function endSwipe(e: PointerEvent<HTMLElement>) {
    if (isPhone()) return;
    // Touch browsers can suppress the compatibility click after a swipe.
    if (
      closed &&
      e.isPrimary &&
      e.pointerType === "touch" &&
      (e.target as Element).closest(".machine")
    ) {
      swiped.current = true;
      fold(false);
      return;
    }
    const start = swipe.current;
    if (!start || e.pointerId !== start.id) return;
    swipe.current = null;
    if (start.zoom) {
      swiped.current = true;
      return;
    }
    const dy = e.clientY - start.y;
    if (dy > Math.min(64, innerWidth * 0.12) && dy > 1.2 * Math.abs(e.clientX - start.x)) {
      swiped.current = true;
      if (focused) leave();
      camera.current?.clear();
      fold(true);
    }
  }
  function open() {
    if (swiped.current || spilling) return;
    if (closed && !isPhone()) {
      fold(false);
    } else if (!isPhone() && camera.current) {
      camera.current.enter();
    } else {
      fold(false);
      entryOrigin.current = screenBox();
      location.hash = "desktop";
    }
  }
  return (
    <main
      id="main"
      className="studio display"
      ref={main}
      data-closed={closed}
      data-focus={focused}
      data-power={power}
      onPointerMove={handlePointer}
      onPointerLeave={resetCamera}
      data-night={night}
      onPointerOver={
        !ready
          ? (e) => {
              if ((e.target as Element).closest(".machine,.phone-body")) prepare(true);
            }
          : undefined
      }
      onFocusCapture={
        !ready
          ? (e) => {
              if (e.target.closest(".machine,.phone-body")) prepare(true);
            }
          : undefined
      }
      onPointerDownCapture={startSwipe}
      onPointerCancel={() => {
        swipe.current = null;
      }}
      onPointerUpCapture={endSwipe}
      onClickCapture={(e) => {
        if (swiped.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
        }
        swiped.current = false;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) {
          if (focused) leave();
          else if (closed) fold(false);
        }
      }}
    >
      <h1 className="visually-hidden">
        {site.name} — {site.role}
      </h1>
      <div
        className="scene"
        inert={focused}
        onClick={(e) => {
          if (camera.current?.active && !(e.target as Element).closest(".machine"))
            camera.current.withdraw();
        }}
      >
        <Clover night={night} changeTheme={changeTheme} />
        <div className="table">
          <Phone onOpen={open} restarting={spilling} />
          <Hero closed={closed} onOpen={open} restarting={spilling} />
          <DeskProps
            onSpill={() => setPower("fault")}
            closed={closed}
            disabled={focused}
            restarting={spilling}
          />
        </div>
        <span role="status" className="visually-hidden">
          {power === "fault"
            ? "Teh susu mengenai perangkat."
            : power === "off"
              ? "Perangkat mati."
              : power === "booting"
                ? "Perangkat mulai menyala kembali."
                : power === "waking"
                  ? "Perangkat siap digunakan."
                  : ""}
        </span>
      </div>
      <button
        type="button"
        className="explore-hint"
        lang="en"
        onClick={open}
        aria-controls="mac-desktop"
      >
        {exploreHint}
      </button>
      <section
        className="workspace"
        id="mac-desktop"
        ref={desk}
        aria-label="Ruang kerja Julia"
        tabIndex={-1}
        inert={!focused}
      >
        {ready && (
          <>
            <Wallpaper />
            <Projects
              focused={focused}
              leave={leave}
              shut={() => {
                leave();
                if (!isPhone()) fold(true);
              }}
              night={night}
              changeTheme={changeTheme}
              projects={projects}
              panels={panels}
              section={view === "desktop" || !view ? null : view}
            />
          </>
        )}
      </section>
    </main>
  );
}
