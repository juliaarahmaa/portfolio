"use client";

import { useEffect, useRef } from "react";

// One reversible path keeps the insect at its current position if tapped mid-flight.
const route = [
  ["start", -24, 0],
  ["lift", 19, 0.16],
  ["arc", 64, 0.32],
  ["dip", 39, 0.48],
  ["rise", 12, 0.63],
  ["glide", 61, 0.8],
  ["land", 24, 1],
] as const;

function Wing({ side }: { side: "left" | "right" }) {
  return (
    <svg aria-hidden="true" className={"wing " + side} viewBox="0 0 56 96">
      <path
        fill="var(--wing-rim)"
        d="M1 43Q21 14 46 7Q58 4 54 21Q53 45 38 51Q48 59 39 72Q27 89 14 84Q3 83 1 50Z"
      />
      <path
        fill="var(--wing)"
        stroke="var(--wing-rim)"
        strokeWidth="1.7"
        d="M3 45Q22 17 44 15L40 24L46 29L42 40L34 47L21 49ZM3 51L29 50L38 55L36 66L26 75L16 78L7 70Z"
      />
      <path
        d="M3 46L42 20M3 46L44 30M3 46L39 42M4 52L38 56M5 52L35 67M5 52L24 76M5 54L14 76"
        stroke="var(--wing-rim)"
        fill="none"
        strokeWidth="1.4"
      />
      <g fill="var(--color-page)">
        {[
          [46, 12],
          [50, 21],
          [49, 28],
          [47, 36],
          [42, 43],
          [39, 61],
          [36, 70],
          [29, 77],
          [19, 81],
        ].map(([x, y]) => (
          <circle key={y} cx={x} cy={y} r="1.8" />
        ))}
      </g>
    </svg>
  );
}

export function WindowBreeze({ perched, onMove }: { perched: boolean; onMove: () => void }) {
  const insect = useRef<HTMLSpanElement>(null);
  const flight = useRef<Animation | null>(null);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const element = insect.current!;
    const frames = route.map(([point, angle, offset]) => ({
      offset,
      transform:
        "translate3d(var(--" +
        point +
        "-x), var(--" +
        point +
        "-y),0) translate(-50%,-50%) rotate(" +
        angle +
        "deg)",
    }));
    const animation = element.animate(frames, {
      duration: 2450,
      fill: "both",
      easing: "ease-in-out",
    });
    animation.pause();
    animation.currentTime = 0;
    flight.current = animation;
    function rest() {
      element.removeAttribute("data-flying");
    }
    function reduce() {
      if (motion.matches && animation.playState === "running") animation.finish();
    }
    animation.onfinish = rest;
    motion.addEventListener("change", reduce);
    return () => {
      animation.cancel();
      flight.current = null;
      motion.removeEventListener("change", reduce);
    };
  }, []);
  function move() {
    const animation = flight.current;
    if (animation) {
      animation.updatePlaybackRate(perched ? -1 : 1);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) animation.finish();
      else {
        insect.current!.setAttribute("data-flying", "");
        animation.play();
      }
    }
    onMove();
  }
  return (
    <button
      className="spot window"
      aria-label={perched ? "Kembalikan kupu-kupu ke tanaman" : "Terbangkan kupu-kupu ke monitor"}
      onClick={move}
    >
      <span className="branches" aria-hidden="true" />
      <span ref={insect} aria-hidden="true" className="butterfly">
        <Wing side="left" />
        <Wing side="right" />
        <svg aria-hidden="true" viewBox="0 0 112 96" className="thorax">
          <path
            fill="none"
            stroke="var(--wing-rim)"
            strokeWidth="1.7"
            d="M55 40Q54 19 43 13M57 40Q58 19 69 13"
          />
          <ellipse cx="56" cy="54" rx="3.5" ry="18" fill="var(--wing-rim)" />
        </svg>
      </span>
    </button>
  );
}
