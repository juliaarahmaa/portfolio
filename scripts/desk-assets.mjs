import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));
for (const name of ["calf", "calf-smile", "milk-tea", "acrylic"]) {
  await sharp("tools/" + name + ".png")
    .webp({ quality: 89, alphaQuality: 90, effort: 6 })
    .toFile("public/" + name + ".webp");
}

const keyRows = [
  "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◉",
  "` 1 2 3 4 5 6 7 8 9 0 - = delete",
  "tab Q W E R T Y U I O P [ ] \\",
  "caps A S D F G H J K L ; ' return",
  "shift Z X C V B N M , . / shift",
  "fn control option ⌘ _ ⌘ option ◀ ▲ ▶",
];

// Raster-free keyboard texture, including key legends and the fingerprint reader.
const { writeFile } = await import("node:fs/promises");
const units = { esc: 1.64, delete: 1.64, tab: 1.64, caps: 1.9, return: 1.9, shift: 2.47, _: 5.45 };
const rows = keyRows.map((str, i) => {
  const keys = str.split(" ");
  const u = (812 - 4.8 * (keys.length - 1)) / keys.reduce((n, k) => n + (units[k] ?? 1), 0);
  let x = 9;
  const row = keys
    .map((key) => {
      const width = Math.round(u * (units[key] ?? 1) * 10) / 10;
      const font = i === 0 || i === 5 || key.length > 1 ? 10 : 14;
      const mark =
        key === "◉"
          ? '<circle r="18" fill="#18181b" stroke="#3c3c3e"/>'
          : '<text y="4" font-size="' + font + '">' + (key === "_" ? "" : key) + "</text>";
      const result =
        '<g transform="translate(' +
        x +
        ' 0)"><rect width="' +
        width +
        '" height="52" y="-24" rx="6" fill="#0e0e10"/><rect width="' +
        width +
        '" height="49" y="-25" rx="6" fill="url(#key)"/><g transform="translate(' +
        width / 2 +
        ' 0)">' +
        mark +
        "</g></g>";
      x = Math.round((x + width + 4.8) * 10) / 10;
      return result;
    })
    .join("");
  return '<g transform="translate(0 ' + (32 + i * 59) + ')">' + row + "</g>";
});
await writeFile(
  "public/keys.svg",
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 830 364" preserveAspectRatio="none" font-family="Arial,sans-serif" text-anchor="middle" fill="#f4f4f6"><defs><linearGradient id="key" x2="0" y2="1"><stop stop-color="#606064"/><stop offset=".07" stop-color="#303032"/><stop offset="1" stop-color="#202024"/></linearGradient></defs>' +
    rows.join("\n") +
    "</svg>\n",
);
