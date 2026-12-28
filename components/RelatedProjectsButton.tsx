"use client";

import type { Category } from "@/lib/types";

export function RelatedProjectsButton({ category }: { category: Category }) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("portfolio:filter", { detail: category }));
    window.location.hash = "karya";
  };

  return (
    <button type="button" onClick={handleClick} className="link">
      Karya terkait
    </button>
  );
}
