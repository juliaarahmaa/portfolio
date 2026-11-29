"use client";

import { useCallback, useEffect, useState } from "react";
import { PixelJulia } from "./PixelJulia";
import { PixelMonogram, wordmarkLetters } from "./PixelMonogram";

export function PixelStage() {
  const [letterIndex, setLetterIndex] = useState(2);
  const [flip, setFlip] = useState(false);
  const [hop, setHop] = useState(0);

  const moveRandom = useCallback(() => {
    setLetterIndex((current) => {
      let next = Math.floor(Math.random() * wordmarkLetters.length);
      if (next === current) {
        next = (next + 1) % wordmarkLetters.length;
      }
      setFlip(wordmarkLetters[next].x < wordmarkLetters[current].x);
      return next;
    });
    setHop((value) => value + 1);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(moveRandom, 2200);
    return () => window.clearInterval(timer);
  }, [moveRandom]);

  const letter = wordmarkLetters[letterIndex];
  const bottom = `${((7 - letter.topRow) / 7) * 100}%`;

  return (
    <button
      type="button"
      onClick={moveRandom}
      aria-label="Klik untuk membuat Julia melompat di teks Julia"
      className="relative block w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left"
    >
      <div className="h-[220px] w-full sm:h-[260px]" aria-hidden="true" />

      <div className="relative w-full">
        <div className="pointer-events-none w-full" aria-hidden="true">
          <PixelMonogram />
        </div>
        <PixelJulia key={hop} left={letter.x} bottom={bottom} flip={flip} />
      </div>
    </button>
  );
}
