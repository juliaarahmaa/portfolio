"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { destinations, sections, type Destination } from "@/content/room";
import { WindowBreeze } from "./WindowBreeze";
import { RoomIcon as Icon } from "./RoomIcon";
import { RoomView } from "./RoomView";
import { Hero } from "./Hero";

export function Room({ panels }: { panels: Record<Destination, ReactNode> }) {
  const [active, setActive] = useState<Destination | null>(null);
  const [closing, setClosing] = useState(false);
  const [night, setNight] = useState(false);
  const [perched, setPerched] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function sync() {
      const hash = location.hash.slice(1);
      const next = sections.find((id) => id === hash);
      if (next) {
        setClosing(false);
        setActive(next);
      } else if (dialog.current?.open) setClosing(true);
    }
    function capture(event: MouseEvent) {
      if (!dialog.current?.open && event.target instanceof Element)
        trigger.current = event.target.closest("a");
    }
    sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", capture, true);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", capture, true);
    };
  }, []);

  useEffect(() => {
    const modal = dialog.current!,
      room = stage.current!;
    if (!active) return;
    if (closing) {
      const timer = setTimeout(
        () => {
          modal.close();
          setActive(null);
          setClosing(false);
          (trigger.current ?? room.querySelector<HTMLElement>(".monitor"))?.focus({
            preventScroll: true,
          });
          trigger.current = null;
        },
        matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : active === "tentang"
            ? 675
            : 380,
      );
      return () => clearTimeout(timer);
    }
    function aim() {
      const target = room.querySelector<HTMLElement>('[data-to="' + active + '"]');
      const zoom =
        active === "karya"
          ? Math.max(
              1.35,
              Math.min(
                2.35,
                innerWidth / (target!.offsetWidth * 1.07),
                innerHeight / (target!.offsetHeight * 1.1),
              ),
            )
          : 1.85;
      const x = target ? room.offsetWidth / 2 - target.offsetLeft - target.offsetWidth / 2 : 0;
      const y = target ? room.offsetHeight / 2 - target.offsetTop - target.offsetHeight / 2 : 0;
      const bound = (v: number, d: number) =>
        Math.sign(v) * Math.min(Math.abs(v) * zoom, (d * (zoom - 1)) / 2);
      room.style.setProperty(
        "--camera",
        "translate3d(" +
          bound(x, room.offsetWidth) +
          "px," +
          bound(y, room.offsetHeight) +
          "px,0) scale(" +
          (target ? zoom : 1) +
          ")",
      );
    }
    aim();
    const observer = new ResizeObserver(aim);
    observer.observe(room);
    if (!modal.open) modal.showModal();
    modal.querySelector<HTMLElement>(".close")?.focus({ preventScroll: true });
    modal.querySelector<HTMLElement>(".panel:not([hidden])")?.scrollTo(0, 0);
    return () => observer.disconnect();
  }, [active, closing]);

  function close() {
    history.replaceState(history.state, "", location.pathname + location.search);
    setClosing(true);
  }
  return (
    <main
      id="main"
      className="room"
      data-night={night}
      data-perched={perched}
      data-open={closing ? null : active}
    >
      <div className="stage" ref={stage}>
        <RoomView
          night={night}
          paused={!!active}
          perched={perched}
          closeUp={!!active && !closing}
        />
        <Hero />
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
          aria-haspopup="dialog"
        />
        <button
          className="spot lamp"
          aria-label="Cahaya malam"
          aria-pressed={night}
          onClick={() => setNight((n) => !n)}
        />
        <WindowBreeze perched={perched} onMove={() => setPerched((v) => !v)} />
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
        {sections.map((id) => (
          <div className={"panel " + id} key={id} hidden={active !== id}>
            {panels[id]}
          </div>
        ))}
      </dialog>
    </main>
  );
}
