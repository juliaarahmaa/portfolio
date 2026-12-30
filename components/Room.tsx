"use client";

import {
  useEffect,
  useEffectEvent,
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
import { Hero } from "./Hero";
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
    const scene = main.current?.querySelector<HTMLElement>(".viewfinder");
    scene?.style.removeProperty("--eye-x");
    scene?.style.removeProperty("--eye-y");
  }
  const main = useRef<HTMLElement>(null);
  const [closed, fold] = useState(false);
  useLayoutEffect(() => {
    if (closed || isPhone() || reduce()) return;
    const root = main.current!;
    const hinge = root.querySelector<HTMLElement>(".lid")!;
    const motion = hinge
      .getAnimations()
      .filter((a) => "transitionProperty" in a && a.transitionProperty === "transform");
    if (!motion.length) return;
    // The live desktop is projected separately from the physical hinge.
    // Wait for the actual transition, including a reversed or cancelled fold.
    root.setAttribute("data-opening", "");
    let current = true;
    void Promise.allSettled(motion.map((animation) => animation.finished)).then(() => {
      if (current) root.removeAttribute("data-opening");
    });
    return () => {
      current = false;
      root.removeAttribute("data-opening");
    };
  }, [closed]);
  const [power, setPower] = useState<Power>("on");
  const spilling = power !== "on";
  useEffect(() => {
    if (power === "on") return;
    const { next, duration } = recovery[power];
    const id = window.setTimeout(() => setPower(next), duration);
    return () => clearTimeout(id);
  }, [power]);
  const desk = useRef<HTMLElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const camera = useRef<ReturnType<typeof createDeskCamera> | null>(null);
  const entryOrigin = useRef<DOMRect | null>(null);
  const phoneAnimations = useRef<Animation[]>([]);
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

  const scrollingOut = useRef(false);
  const onWithdraw = useEffectEvent(() => {
    scrollingOut.current = true;
    leave();
  });
  useLayoutEffect(() => {
    const controller = createDeskCamera(main.current!, onWithdraw);
    camera.current = controller;
    return () => {
      controller.destroy();
      camera.current = null;
      phoneAnimations.current.forEach((a) => a.cancel());
      phoneAnimations.current = [];
    };
  }, []);

  useLayoutEffect(() => {
    const surface = desk.current!;
    function animateCamera(origin: DOMRect | null, enter: boolean) {
      if (reduce() || !origin?.width || !origin.height) return;
      const scene = main.current!.querySelector<HTMLElement>(".scene")!;
      const { width, height } = surface.getBoundingClientRect();
      const scale = Math.max(width / origin.width, height / origin.height) * 1.008;
      const x = width / 2 - (origin.x + origin.width / 2) * scale;
      const y = height / 2 - (origin.y + origin.height / 2) * scale;
      const timing: KeyframeAnimationOptions = {
        duration: enter ? 735 : 620,
        direction: enter ? "normal" : "reverse",
        easing: "cubic-bezier(.42,0,.15,1)",
        fill: "both",
      };
      // Advance through the whole scene. Switch to live controls only once
      // the glass fills the viewport, without stretching the phone frame.
      const dolly = scene.animate(
        [{ transform: "none" }, { transform: `translate3d(${x}px,${y}px,0) scale(${scale})` }],
        timing,
      );
      const reveal = surface.animate(
        [
          { opacity: 0, visibility: "visible" },
          { opacity: 0, visibility: "visible", offset: 0.74 },
          { opacity: 1, visibility: "visible" },
        ],
        timing,
      );
      phoneAnimations.current = [dolly, reveal];
      reveal.onfinish = () => {
        if (!phoneAnimations.current.includes(reveal)) return;
        dolly.cancel();
        reveal.cancel();
        phoneAnimations.current = [];
      };
    }

    phoneAnimations.current.forEach((a) => a.cancel());
    phoneAnimations.current = [];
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
      entryOrigin.current = null;
      if (!lastTrigger.current) {
        wasFocused.current = false;
        return;
      }
      if (main.current?.dataset.closed !== "true") {
        if (isPhone()) animateCamera(screenBox(), false);
        else camera.current?.exit();
      } else camera.current?.clear();
      if (!scrollingOut.current) lastTrigger.current?.focus({ preventScroll: true });
      scrollingOut.current = false;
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
      isPhone() ||
      focused ||
      spilling ||
      e.pointerType !== "mouse" ||
      e.buttons ||
      reduce() ||
      main.current?.querySelector("dialog[open], .cup[data-falling]")
    )
      return;
    const scene = main.current!.querySelector<HTMLElement>(".viewfinder")!;
    // Project the entire still life with one camera, including the live desktop.
    const angle = (value: number) => String(Math.sin((value - 0.5) * Math.PI).toFixed(3));
    scene.style.setProperty("--eye-x", angle(e.clientX / innerWidth));
    scene.style.setProperty("--eye-y", angle(e.clientY / innerHeight));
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
    if (swiped.current || spilling || main.current?.hasAttribute("data-opening")) return;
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
      onPointerLeave={() => {
        if (!camera.current?.active) resetCamera();
      }}
      data-night={night}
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
      <div className="viewfinder">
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
        <section
          className="workspace"
          id="mac-desktop"
          ref={desk}
          aria-label="Ruang kerja Julia"
          tabIndex={-1}
          inert={!focused}
        >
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
        </section>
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
    </main>
  );
}
