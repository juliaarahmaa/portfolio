import type { ReactNode } from "react";

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-lavender-300/40 px-3 py-1 text-sm font-semibold text-ink ${className}`}
    >
      {children}
    </span>
  );
}
