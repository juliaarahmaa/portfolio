"use client";

import { useEffect, useRef, useState } from "react";

export function InteractiveBackground() {
  const primaryRef = useRef<HTMLDivElement>(null);
  const secondaryRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    update();
    finePointer.addEventListener("change", update);
    reducedMotion.addEventListener("change", update);

    return () => {
      finePointer.removeEventListener("change", update);
      reducedMotion.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const primary = primaryRef.current;
    const secondary = secondaryRef.current;
    if (!primary || !secondary) return;

    let frame = 0;
    let last = performance.now();
    let targetX = window.innerWidth * 0.7;
    let targetY = window.innerHeight * 0.3;
    let x = targetX;
    let y = targetY;
    let slowX = targetX;
    let slowY = targetY;

    const paint = () => {
      primary.style.transform = `translate3d(${x - 360}px, ${y - 360}px, 0)`;
      secondary.style.transform = `translate3d(${slowX - 130}px, ${slowY - 130}px, 0)`;
    };

    const tick = (now: number) => {
      const delta = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ease = 1 - Math.exp(-12 * delta);
      const slowEase = 1 - Math.exp(-6 * delta);

      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      slowX += (targetX - slowX) * slowEase;
      slowY += (targetY - slowY) * slowEase;
      paint();
      frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    paint();
    frame = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, [enabled]);

  return (
    <div aria-hidden="true" className={`interactive-bg ${enabled ? "is-active" : ""}`}>
      <div ref={primaryRef} className="spotlight spotlight-primary" />
      <div ref={secondaryRef} className="spotlight spotlight-secondary" />
    </div>
  );
}
