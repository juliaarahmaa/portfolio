import type { ReactNode } from "react";

type ChipProps = {
  children: ReactNode;
  className?: string;
};

export function Chip({ children, className = "" }: ChipProps) {
  return (
    <span
      className={`inline-flex items-center border border-ink px-2 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ink ${className}`}
    >
      {children}
    </span>
  );
}
