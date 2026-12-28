"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

export function RoomView({
  perched,
  night,
  paused,
  closeUp,
}: {
  perched: boolean;
  night: boolean;
  paused: boolean;
  closeUp: boolean;
}) {
  const image = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ night, paused, closeUp });
  const gust = useRef(0);
  const lastPerch = useRef(perched);
  const wake = useRef(() => {});
  useEffect(() => {
    if (lastPerch.current !== perched) {
      gust.current = 1;
      lastPerch.current = perched;
    }
    settings.current = { night, paused, closeUp };
    wake.current();
  }, [night, paused, closeUp, perched]);
  useEffect(() => {
    const poster = image.current!,
      screen = canvas.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let abort = new AbortController(),
      frame = 0,
      timer = 0,
      last = 0,
      depth = 0,
      breeze = 0,
      light = 0;
    let draw: ((time: number, night: number, depth: number, gust: number) => void) | undefined;
    function render(now: number) {
      frame = 0;
      if (!draw || document.hidden) return;
      const { night, paused, closeUp } = settings.current;
      const target = Number(night);
      const ambient = !paused && !motion.matches;
      const distance = Number(closeUp);
      const changing = Math.abs(target - light) > 0.005 || Math.abs(distance - depth) > 0.004;
      if (!ambient && !changing && !screen.hidden) return;
      if (now - last > (gust.current > 0.01 ? 30 : 65) || changing || screen.hidden) {
        const elapsed = Math.min(100, now - last);
        const fraction = motion.matches ? 1 : 1 - Math.exp(-elapsed / 95);
        light += (target - light) * fraction;
        depth += (distance - depth) * fraction;
        if (ambient) {
          breeze += (elapsed / 1000) * (1 + gust.current * 1.5);
          gust.current *= Math.exp(-elapsed / 950);
        } else if (motion.matches) gust.current = 0;
        draw(breeze, light, depth, gust.current);
        screen.hidden = false;
        last = now;
      }
      if (ambient || changing) start();
    }
    function start() {
      if (!frame && draw) frame = requestAnimationFrame(render);
    }
    function stop() {
      abort.abort();
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      frame = 0;
      draw = undefined;
      screen.hidden = true;
    }
    function load() {
      stop();
      abort = new AbortController();
      const { signal } = abort;
      timer = window.setTimeout(async () => {
        try {
          const { loadRoom } = await import("@/lib/roomScene");
          if (signal.aborted) return;
          const scene = await loadRoom(screen, poster, signal);
          if (signal.aborted) return;
          draw = scene;
          start();
        } catch {
          if (!signal.aborted) stop();
        }
      }, 600);
    }
    function lost(event: Event) {
      event.preventDefault();
      stop();
    }
    wake.current = start;
    if (poster.complete && poster.naturalWidth) load();
    poster.addEventListener("load", load);
    screen.addEventListener("webglcontextlost", lost);
    screen.addEventListener("webglcontextrestored", load);
    document.addEventListener("visibilitychange", start);
    motion.addEventListener("change", start);
    return () => {
      stop();
      poster.removeEventListener("load", load);
      screen.removeEventListener("webglcontextlost", lost);
      screen.removeEventListener("webglcontextrestored", load);
      document.removeEventListener("visibilitychange", start);
      motion.removeEventListener("change", start);
    };
  }, []);
  return (
    <>
      <picture>
        <source
          type="image/avif"
          media="(max-width:600px) and (max-aspect-ratio: 9/10)"
          srcSet="/atelier-phone.avif"
          width="780"
          height="1418"
        />
        <source
          media="(max-aspect-ratio: 9/10)"
          srcSet="/atelier-portrait.webp"
          width="1200"
          height="2182"
        />
        <Image
          unoptimized
          ref={image}
          loading="eager"
          decoding="sync"
          src="/atelier.webp"
          width="2160"
          height="1215"
          alt=""
          fetchPriority="high"
          draggable={false}
        />
      </picture>
      <canvas ref={canvas} aria-hidden="true" hidden />
      <div className="dust" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 13) % 33) + "%",
              top: ((i * 23) % 77) + "%",
              animationDelay: -i * 1.6 + "s",
            }}
          />
        ))}
      </div>
    </>
  );
}
