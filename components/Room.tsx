"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { destinations, sections, type Destination } from "@/content/room";
import { WindowBreeze } from "./WindowBreeze";
import { RoomIcon as Icon } from "./RoomIcon";
import { RoomView } from "./RoomView";
import { Hero } from "./Hero";
import { animateBook } from "@/lib/bookMotion";

export function Room({ panels }: { panels: Record<Destination, ReactNode> }) {
  const [active, setActive] = useState<Destination | null>(null);
  const [closing, setClosing] = useState(false);
  const [night, setNight] = useState(false);
  const [perched, setPerched] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const motion = useRef<ReturnType<typeof animateBook> | null>(null);
  const computing = active === "karya";
  const close = useCallback(() => {
    history.replaceState(history.state, "", location.pathname + location.search);
    setClosing(true);
  }, []);

  useEffect(() => {
    function sync() {
      const next = sections.find((id) => id === location.hash.slice(1));
      setClosing(!next);
      if (next) setActive(next);
    }
    function capture(event: MouseEvent) {
      if (!dialog.current?.open && event.target instanceof Element) {
        const target = event.target.closest<HTMLElement>("a[href^='#']");
        if (target) trigger.current = target;
      }
    }
    if (location.hash) sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", capture, true);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", capture, true);
    };
  }, []);

  useEffect(() => {
    if (!computing || closing) return;
    function outside(e: MouseEvent) {
      if (e.target instanceof Element && !e.target.closest(".display")) close();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.defaultPrevented) close();
    }
    document.addEventListener("click", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [computing, closing, close]);

  useLayoutEffect(() => {
    const modal = dialog.current!,
      room = stage.current!;
    if (!active) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (closing) {
      const duration = motion.current?.reverse() ?? (computing ? 390 : 355);
      const delay = motion.current ? Math.max(0, duration - 560) : 0;
      room.style.setProperty("--return-delay", delay + "ms");
      modal.style.setProperty("--return-delay", delay + "ms");
      const timer = setTimeout(
        () => {
          modal.close();
          setActive(null);
          setClosing(false);
          room.style.removeProperty("--return-delay");
          modal.style.removeProperty("--return-delay");
          requestAnimationFrame(() => {
            if (!location.hash)
              (trigger.current ?? room.querySelector<HTMLElement>(".monitor"))?.focus({
                preventScroll: true,
              });
            trigger.current = null;
          });
        },
        reduced ? 0 : duration,
      );
      return () => clearTimeout(timer);
    }

    const target = room.querySelector<HTMLElement>('[data-to="' + active + '"]')!;
    function aim() {
      const w = target.offsetWidth,
        h = target.offsetHeight;
      // In portrait we see the middle of the screen with its top and bottom bezel.
      const fit = Math.min((innerWidth * 0.935) / w, (innerHeight * 0.9) / h);
      const zoom = computing ? Math.max(fit, Math.min(5.8, (innerHeight * 0.62) / h)) : 1.85;
      const bound = (v: number, limit: number) => Math.sign(v) * Math.min(Math.abs(v), limit);
      function offset(start: number, size: number, center: number, viewport: number) {
        const correction = viewport / 2 - start - size / 2;
        return (
          correction + bound((size / 2 - center) * zoom, Math.max(0, (size * zoom - viewport) / 2))
        );
      }
      const x = offset(room.offsetLeft, room.offsetWidth, target.offsetLeft + w / 2, innerWidth);
      const y = offset(room.offsetTop, room.offsetHeight, target.offsetTop + h / 2, innerHeight);
      if (computing) {
        target.style.setProperty("--ui-scale", String(1 / zoom));
        target.style.setProperty("--ui-width", Math.min(innerWidth, w * zoom) + "px");
        target.style.setProperty("--ui-height", h * zoom + "px");
      }
      room.style.setProperty(
        "--camera",
        "translate3d(" + x + "px," + y + "px,0) scale(" + zoom + ")",
      );
    }
    aim();
    const observer = new ResizeObserver(aim);
    observer.observe(room);
    if (computing) {
      modal.close();
      room.querySelector<HTMLElement>(".pc-back")?.focus({ preventScroll: true });
    } else {
      if (!modal.open) modal.showModal();
      modal.querySelector<HTMLElement>(".close")?.focus({ preventScroll: true });
      modal.querySelector<HTMLElement>(".panel:not([hidden])")?.scrollTo(0, 0);
      if (active === "cv") modal.querySelector(".dossier")?.scrollTo(0, 0);
      if (active === "tentang" && !reduced) {
        if (motion.current) motion.current.forward();
        else motion.current = animateBook(modal, target);
      }
    }
    return () => observer.disconnect();
  }, [active, computing, closing]);

  useEffect(() => {
    if (active !== "tentang") return;
    return () => {
      motion.current?.dispose();
      motion.current = null;
    };
  }, [active]);

  return (
    <main
      id="main"
      className="room"
      data-night={night}
      data-open={closing ? null : active}
      data-return={closing ? active : null}
    >
      <div className="stage" ref={stage}>
        <RoomView
          night={night}
          paused={!!active}
          perched={perched}
          closeUp={!!active && !computing && !closing}
        />
        <Hero focused={computing}>
          <section
            id="desktop"
            className="workspace"
            hidden={!computing}
            aria-label="Komputer Julia"
          >
            <button className="pc-back" onClick={close} aria-label="Kembali ke kamar">
              <Icon name="close" />
            </button>
            {panels.karya}
          </section>
        </Hero>
        <div inert={computing}>
          {sections
            .filter((id) => id !== "karya")
            .map((id) => (
              <a
                className="spot"
                key={id}
                data-to={id}
                href={"#" + id}
                aria-label={destinations[id][1] + ", " + destinations[id][0]}
                aria-haspopup="dialog"
              />
            ))}
          <a
            className="spot keys"
            href="#karya"
            aria-label="Keyboard, buka karya Julia"
            aria-controls="desktop"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: null }))
            }
          />
          <button
            className="spot lamp"
            aria-label="Cahaya malam"
            aria-pressed={night}
            onClick={() => setNight((n) => !n)}
          />
          <WindowBreeze perched={perched} onMove={() => setPerched((p) => !p)} />
        </div>
      </div>
      <dialog
        ref={dialog}
        className="viewer"
        data-active={active}
        data-closing={closing}
        aria-label={active ? destinations[active][0] : undefined}
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <button className="round close" onClick={close} aria-label="Kembali ke kamar">
          <Icon name="close" />
        </button>
        {sections
          .filter((id) => id !== "karya")
          .map((id) => (
            <div className={"panel " + id} key={id} hidden={active !== id}>
              {panels[id]}
            </div>
          ))}
      </dialog>
    </main>
  );
}
