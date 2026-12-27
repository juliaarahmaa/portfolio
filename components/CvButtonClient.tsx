"use client";

type CvButtonClientProps = {
  available: boolean;
  variant?: "primary" | "secondary" | "text" | "inverse" | "inverseText";
  className?: string;
  label?: string;
};

export function CvButtonClient({ available, className, label }: CvButtonClientProps) {
  return available ? (
    <a href="#cv" className={className}>
      {label ?? "CV Julia"}
    </a>
  ) : null;
}
