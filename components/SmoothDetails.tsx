"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";

type SmoothDetailsProps = {
  defaultOpen?: boolean;
  summary: ReactNode;
  children: ReactNode;
};

export function SmoothDetails({ defaultOpen = false, summary, children }: SmoothDetailsProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const pendingOpen = useRef(false);
  const animating = useRef(false);

  useEffect(() => {
    if (!open || !pendingOpen.current) return;
    pendingOpen.current = false;

    const panel = panelRef.current;
    if (!panel || !panel.animate) return;

    const height = panel.scrollHeight;
    panel.style.height = "0px";
    animating.current = true;

    const animation = panel.animate(
      [{ height: "0px" }, { height: `${height}px` }],
      { duration: 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );

    animation.onfinish = () => {
      panel.style.height = "";
      animating.current = false;
    };
  }, [open]);

  const handleToggle = (event: ReactMouseEvent<HTMLElement>) => {
    event.preventDefault();
    if (animating.current) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panel = panelRef.current;

    if (reduceMotion || !panel || !panel.animate) {
      setOpen((value) => !value);
      return;
    }

    if (!open) {
      panel.style.height = "0px";
      pendingOpen.current = true;
      setOpen(true);
      return;
    }

    const height = panel.offsetHeight;
    panel.style.height = `${height}px`;
    animating.current = true;

    const animation = panel.animate(
      [{ height: `${height}px` }, { height: "0px" }],
      { duration: 220, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );

    animation.onfinish = () => {
      setOpen(false);
      panel.style.height = "";
      animating.current = false;
    };
  };

  return (
    <details open={open} className="experience-toggle group">
      <summary
        onClick={handleToggle}
        className="grid w-full cursor-pointer list-none gap-3 py-6 transition-colors duration-[120ms] hover:bg-lavender-300/20 sm:grid-cols-12 sm:items-baseline"
      >
        {summary}
        <span className="flex sm:col-span-2 sm:justify-end">
          <span
            aria-hidden="true"
            className="toggle-plus inline-flex h-7 w-7 items-center justify-center border-2 border-ink font-mono text-xs text-ink"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="toggle-minus inline-flex h-7 w-7 items-center justify-center border-2 border-ink font-mono text-xs text-ink"
          >
            −
          </span>
        </span>
      </summary>

      <div
        ref={panelRef}
        className="experience-panel grid gap-6 overflow-hidden pb-6 sm:grid-cols-12"
      >
        {children}
      </div>
    </details>
  );
}
