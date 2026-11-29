const colors: Record<string, string> = {
  C: "#645CAA",
  c: "#4B4487",
  H: "#BFACE0",
  h: "#A084CA",
  F: "#F0C7B4",
  E: "#2B2542",
  M: "#C9796B",
  B: "#14121D",
  O: "#A084CA",
  W: "#FDFAFF",
  S: "#D9B36A",
  T: "#D9B36A",
  K: "#1E1930",
};

const frameA = [
  ".....CCCCCCCCCC.....",
  "...CCCCCCCCCCCCCC...",
  "..CCCCCCCCCCCCCCCC..",
  "..CCCCCCCCCCCCCCCC.T",
  "....cccccccccccc..T.",
  ".....HHHHHHHH...T...",
  "....HHHHHHHHHH..T...",
  "....HHhFFFFFFhHH....",
  "....HHhFFFFFFhHH....",
  "....HHhFEFFEFhHH....",
  "....HHhFFFFFFhHH....",
  "....HHhFFMMFFhHH....",
  "....HHhFFFFFFhHH....",
  ".....HHhFFFFhHH.....",
  "....HHHHHHHHHHHH....",
  "...HHHBBWWBBHHH.....",
  "...HHBBBBBBBBHH.....",
  "...HHBBSSSSBBHH.....",
  "...HHFFSSSSFFHH.....",
  "...OBBBSSSSBBBO.....",
  "...OBBBBBBBBBBBO....",
  "..OBBBBBBBBBBBBBO...",
  "..OBBBBBBBBBBBBBO...",
  "...OBBBKKKKBBBO.....",
];

const frameB = [
  ".....CCCCCCCCCC.....",
  "...CCCCCCCCCCCCCC...",
  "..CCCCCCCCCCCCCCCC..",
  "..CCCCCCCCCCCCCCCC.T",
  "....cccccccccccc..T.",
  ".....HHHHHHHH...T...",
  "....HHHHHHHHHH..T...",
  "....HHhFFFFFFhHH....",
  "....HHhFFFFFFhHH....",
  "....HHhFEFFEFhHH....",
  "....HHhFFFFFFhHH....",
  "....HHhFFMMFFhHH....",
  "....HHhFFFFFFhHH....",
  ".....HHhFFFFhHH.....",
  "....HHHHHHHHHHHH....",
  "...HHHBBWWBBHHH.....",
  "...HHBBBBBBBBHH.....",
  "...HHBBSSSSBBHH.....",
  "...HHFFSSSSFFHH.....",
  "...OBBBSSSSBBBO.....",
  "...OBBBBBBBBBBBO....",
  "..OBBBBBBBBBBBBBO...",
  "..OBBBBBBBBBBBBBO...",
  "...OBBKKKKBBBO......",
];

function PixelFrame({ rows, className }: { rows: string[]; className: string }) {
  return (
    <div className={`pixel-frame ${className}`}>
      {rows.flatMap((row, y) =>
        row.split("").map((cell, x) => (
          <span
            key={`${x}-${y}`}
            style={{ backgroundColor: colors[cell] ?? "transparent" }}
          />
        )),
      )}
    </div>
  );
}

export function PixelJulia({
  left,
  bottom,
  flip = false,
}: {
  left: number;
  bottom: string;
  flip?: boolean;
}) {
  return (
    <div
      className="pixel-julia"
      style={{ left: `${left}%`, bottom }}
      aria-hidden="true"
    >
      <div className={flip ? "pixel-julia-flip" : undefined}>
        <div className="pixel-julia-bob">
          <PixelFrame rows={frameA} className="pixel-frame-a" />
          <PixelFrame rows={frameB} className="pixel-frame-b" />
        </div>
      </div>
    </div>
  );
}
