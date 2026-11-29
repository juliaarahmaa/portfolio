"use client";

import type { Category } from "@/lib/types";

export function RelatedProjectsButton({ category }: { category: Category }) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: category }));
    const target = document.getElementById("karya");
    if (!target) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <button type="button" onClick={handleClick} className="btn-brutal-outline w-full">
      Lihat karya terkait
    </button>
  );
}
