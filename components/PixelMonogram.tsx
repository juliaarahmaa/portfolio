const glyphs: Record<string, string[]> = {
  J: [
    ".####",
    ".####",
    "...##",
    "...##",
    "...##",
    "##.##",
    ".###.",
  ],
  u: [
    ".....",
    ".....",
    "##.##",
    "##.##",
    "##.##",
    "##.##",
    ".###.",
  ],
  l: [
    ".##..",
    ".##..",
    ".##..",
    ".##..",
    ".##..",
    ".##..",
    ".###.",
  ],
  i: [
    ".++..",
    ".++..",
    ".....",
    ".##..",
    ".##..",
    ".##..",
    ".###.",
  ],
  a: [
    ".....",
    ".###.",
    ".###.",
    "...##",
    ".####",
    "##.##",
    ".####",
  ],
};

const word = "Julia";

const map = Array.from({ length: 7 }, (_, y) =>
  word
    .split("")
    .map((letter) => glyphs[letter][y])
    .join("."),
);

export const wordmarkLetters = word.split("").map((letter, index) => {
  const start = index * 6;
  const center = start + 2;
  const topRow = glyphs[letter].findIndex((row) => /[#+]/.test(row));

  return {
    char: letter,
    x: ((center + 0.5) / 29) * 100,
    topRow: topRow === -1 ? 0 : topRow,
  };
});

const fills: Record<string, string> = {
  "#": "bg-paper",
  "+": "bg-pink-200",
};

export function PixelMonogram({ className = "" }: { className?: string }) {
  return (
    <div className={`pixel-monogram ${className}`} aria-hidden="true">
      {map.flatMap((row, y) =>
        row.split("").map((cell, x) => {
          if (cell === ".") return <span key={`${x}-${y}`} />;
          return (
            <span
              key={`${x}-${y}`}
              className={`${fills[cell]} ${cell === "+" ? "pixel-accent" : ""}`}
              style={{ animationDelay: `${((x + y) % 6) * 0.4}s` }}
            />
          );
        }),
      )}
    </div>
  );
}
