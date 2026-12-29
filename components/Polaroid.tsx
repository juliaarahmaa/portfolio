import Image from "next/image";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { graduationSession } from "@/content/room";
import { RoomIcon } from "./RoomIcon";

export type PrintSelection = {
  print: (typeof graduationSession.prints)[number];
  trigger: HTMLElement;
};

type Props = PrintSelection & { dismiss: () => void };

function restingPose(trigger: HTMLElement, frame: HTMLElement) {
  const from = trigger.querySelector(".object")!.getBoundingClientRect();
  const to = frame.getBoundingClientRect();
  const x = from.left + from.width / 2 - to.left - to.width / 2;
  const y = from.top + from.height / 2 - to.top - to.height / 2;
  return `translate(${x}px,${y}px) rotate(${trigger.classList.contains("first") ? -11 : 12}deg) scale(${from.width / to.width},${from.height / to.height})`;
}

export function Polaroid({ print, trigger, dismiss }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLButtonElement>(null);
  const automatic = useRef(0);
  const [back, flip] = useState(false);
  const [closing, setClosing] = useState(false);
  useLayoutEffect(() => {
    const el = dialog.current!;
    const card = frame.current!;
    el.showModal();
    card.focus({ preventScroll: true });
    const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const where = restingPose(trigger, card);
    const animation = motion
      ? card.animate(
          [
            { transform: where, opacity: 0.45 },
            { transform: "none", opacity: 1 },
          ],
          {
            duration: 460,
            easing: "cubic-bezier(.18,.78,.22,1)",
          },
        )
      : null;
    automatic.current = window.setTimeout(() => flip(true), 4000);
    return () => {
      window.clearTimeout(automatic.current);
      animation?.cancel();
      el.close();
      trigger.focus({ preventScroll: true });
    };
  }, [trigger]);

  function turn() {
    if (closing) return;
    clearTimeout(automatic.current);
    flip((value) => !value);
  }
  function close() {
    if (closing) return;
    clearTimeout(automatic.current);
    const card = frame.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dismiss();
      return;
    }
    setClosing(true);
    const current = getComputedStyle(card).transform;
    card.getAnimations().forEach((a) => a.cancel());
    const animation = card.animate(
      [{ transform: current }, { transform: restingPose(trigger, card), opacity: 0.18 }],
      { duration: 330, easing: "cubic-bezier(.35,0,.28,1)", fill: "both" },
    );
    animation.onfinish = dismiss;
  }
  return (
    <dialog
      ref={dialog}
      className="print-view"
      data-closing={closing}
      aria-label={print.alt}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          turn();
        }
      }}
    >
      <button
        type="button"
        ref={frame}
        className="print-turn"
        data-back={back}
        style={
          {
            "--print-ratio": print.width / 1000 / (0.9 + (0.178 * print.width) / 1000),
          } as CSSProperties
        }
        onClick={turn}
        aria-label={back ? "Lihat kembali foto" : "Balik foto"}
      >
        <span className="print-paper">
          <span className="print-front" aria-hidden={back}>
            <Image
              unoptimized
              src={print.src}
              width={print.width}
              height={1000}
              alt={print.alt}
              loading="eager"
            />
          </span>
          <span className="print-back" aria-hidden={!back}>
            <span>{graduationSession.caption}</span>
          </span>
        </span>
      </button>
      <span className="visually-hidden" aria-live="polite">
        {back ? graduationSession.caption : print.alt}
      </span>
      <button type="button" aria-label="Tutup foto" className="print-close" onClick={close}>
        <RoomIcon name="close" />
      </button>
    </dialog>
  );
}
