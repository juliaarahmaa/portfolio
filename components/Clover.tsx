import { useRef } from "react";
import type { ThemeProps } from "./Settings";

export function Clover({ night, changeTheme }: ThemeProps) {
  const down = useRef<number | null>(null);
  const pulled = useRef(false);
  function reset(el: HTMLElement) {
    down.current = null;
    el.style.removeProperty("--pull");
    el.removeAttribute("data-pull");
  }
  return (
    <button
      className="pendant"
      aria-label={night ? "Tarik untuk mode terang" : "Tarik untuk mode gelap"}
      aria-pressed={night}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        down.current = e.clientY;
        pulled.current = false;
        e.currentTarget.setAttribute("data-pull", "");
      }}
      onPointerMove={(e) => {
        if (down.current === null || !e.isPrimary) return;
        const distance = Math.max(0, e.clientY - down.current);
        e.currentTarget.style.setProperty("--pull", Math.min(86, distance * 0.8) + "px");
      }}
      onPointerUp={(e) => {
        if (down.current === null || !e.isPrimary) return;
        const dy = e.clientY - down.current;
        reset(e.currentTarget);
        pulled.current = Math.abs(dy) > 5;
        if (dy >= 20) changeTheme(!night);
      }}
      onPointerCancel={(e) => reset(e.currentTarget)}
      onClick={(e) => {
        if (!e.detail || !pulled.current) changeTheme(!night);
      }}
    >
      <svg viewBox="0 0 90 104" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="jade" x1="0" y1="0" x2=".68" y2="1">
            <stop stopColor="var(--mint)" />
            <stop offset=".46" stopColor="var(--clover)" />
            <stop offset="1" stopColor="var(--jade)" />
          </linearGradient>
          <linearGradient id="brass">
            <stop stopColor="var(--brass)" />
            <stop offset=".4" stopColor="var(--vanilla)" />
            <stop offset="1" stopColor="var(--gilding)" />
          </linearGradient>
        </defs>
        <circle cx="45" cy="13" r="7" stroke="url(#brass)" strokeWidth="4" />
        <g transform="translate(45 54)">
          <path d="M0 0Q0 41-29 45" stroke="url(#brass)" strokeWidth="5" strokeLinecap="round" />
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={"rotate(" + angle + ")"}>
              <path
                d="M0 0C-43-29-17-51 0-34 18-51 43-29 0 0Z"
                fill="url(#jade)"
                stroke="url(#brass)"
                strokeWidth="2.5"
              />
              <path
                d="M-16-27Q-16-36-7-34"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                opacity=".75"
              />
            </g>
          ))}
          <circle r="5" fill="url(#brass)" />
        </g>
      </svg>
      <span aria-hidden="true" />
    </button>
  );
}
