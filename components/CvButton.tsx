import fs from "node:fs";
import path from "node:path";
import { CvButtonClient } from "./CvButtonClient";

type CvButtonProps = {
  variant?: "primary" | "secondary" | "text" | "inverse" | "inverseText";
  className?: string;
  label?: string;
};

export function CvButton({ variant = "primary", className = "", label }: CvButtonProps) {
  const available = fs.existsSync(
    path.join(process.cwd(), "public", "assets", "cv", "CV_JULIA RAHMA UTAMI_2026.pdf"),
  );

  return (
    <CvButtonClient
      available={available}
      variant={variant}
      className={className}
      label={label}
    />
  );
}
