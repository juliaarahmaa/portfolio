"use client";

import { useState } from "react";
import { site } from "@/lib/site";

type CvButtonClientProps = {
  available: boolean;
  variant?: "primary" | "secondary" | "text" | "inverse" | "inverseText";
  className?: string;
  label?: string;
};

const variants = {
  primary: "btn-brutal",
  secondary: "btn-brutal-outline",
  text: "px-1 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] underline decoration-2 underline-offset-4 hover:bg-ink hover:text-paper",
  inverse: "btn-brutal-light",
  inverseText:
    "px-1 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-paper underline decoration-paper/50 decoration-1 underline-offset-4 hover:text-pink-200",
};

export function CvButtonClient({
  available,
  variant = "primary",
  className = "",
  label,
}: CvButtonClientProps) {
  const [noteOpen, setNoteOpen] = useState(false);
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 transition ${variants[variant]} ${className}`;
  const isInverse = variant === "inverse" || variant === "inverseText";
  const noteTone = isInverse ? "text-paper/70" : "text-ink-soft";
  const linkTone = isInverse ? "text-pink-200" : "text-purple-600";

  if (available) {
    return (
      <a
        href={site.cvPath}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {label ?? "Lihat CV"} <span aria-hidden="true">↗</span>
      </a>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => setNoteOpen((value) => !value)}
        aria-expanded={noteOpen}
        className={classes}
      >
        {label ?? "Lihat CV"}
        <span className="border border-current px-1.5 py-0.5 font-mono text-[8px] font-medium uppercase tracking-[0.14em]">
          segera
        </span>
      </button>
      {noteOpen ? (
        <span role="status" className={`max-w-xs text-xs leading-snug ${noteTone}`}>
          File CV sedang disiapkan.{" "}
          <a href={`mailto:${site.email}`} className={`underline ${linkTone}`}>
            Minta lewat email
          </a>
          .
        </span>
      ) : null}
    </span>
  );
}
