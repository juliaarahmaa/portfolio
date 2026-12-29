import type { FormatLine } from "@/worker";

export const paragraphs = {
  title: "h2",
  heading: "h3",
  subheading: "h4",
  body: "div",
  quote: "blockquote",
  bullet: "ul",
  number: "ol",
  task: "ul",
  done: "ul",
} as const;
export const ink = { bold: 1, italic: 2, underline: 4, strikeThrough: 8 };
export const highlights = [
  { label: "Kuning", color: "rgb(255, 232, 145)" },
  { label: "Merah muda", color: "rgb(255, 203, 222)" },
  { label: "Hijau", color: "rgb(184, 237, 204)" },
];
type Kind = FormatLine[0];

function maskFor(el: HTMLElement, mask: number) {
  const { tagName, style } = el;
  if (
    tagName === "B" ||
    tagName === "STRONG" ||
    style.fontWeight === "bold" ||
    Number(style.fontWeight) >= 600
  )
    mask |= ink.bold;
  if (tagName === "I" || tagName === "EM" || style.fontStyle === "italic") mask |= ink.italic;
  const decoration = style.textDecorationLine || style.textDecoration;
  if (tagName === "U" || decoration.includes("underline")) mask |= ink.underline;
  if (tagName === "S" || tagName === "STRIKE" || decoration.includes("line-through"))
    mask |= ink.strikeThrough;
  const color = highlights.findIndex((h) => h.color === style.backgroundColor);
  if (color >= 0) mask = (mask & 15) | ((color + 1) << 4);
  return mask;
}

// Normalize browser-specific editing markup into a text stream and a small
// allowlist of styles. Neither pasted HTML nor DOM attributes reach the file.
export function readNote(root: HTMLElement) {
  const text: string[] = [];
  const format: FormatLine[] = [];
  let current = -1;
  function start(kind: Kind) {
    current = text.length;
    text.push("");
    format.push([kind, []]);
  }
  function walk(node: Node, kind: Kind, mask: number) {
    if (node.nodeType === Node.TEXT_NODE) {
      const pieces = (node.textContent ?? "").replaceAll("\u00a0", " ").split("\n");
      for (const [index, part] of pieces.entries()) {
        if (index || current < 0) start(kind);
        if (!part) continue;
        text[current] += part;
        const runs = format[current][1],
          last = runs.at(-1);
        if (last && last[1] === mask) last[0] += part.length;
        else runs.push([part.length, mask]);
      }
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BUTTON") return;
    if (node.tagName === "BR") {
      if (current < 0) start(kind);
      if (node.nextSibling) start(kind);
      return;
    }
    const tag = node.tagName.toLowerCase();
    const style =
      tag === "li"
        ? node.parentElement?.hasAttribute("data-tasks")
          ? node.getAttribute("aria-checked") === "true"
            ? "done"
            : "task"
          : node.parentElement?.tagName === "OL"
            ? "number"
            : "bullet"
        : tag === "p"
          ? "body"
          : (Object.keys(paragraphs) as Kind[]).find((k) => paragraphs[k] === tag);
    if (style) current = -1;
    const length = text.length;
    const flags = maskFor(node, mask);
    for (const child of node.childNodes) walk(child, style ?? kind, flags);
    if (style) {
      if (length === text.length) start(style);
      current = -1;
    }
  }
  for (const child of root.childNodes) walk(child, "body", 0);
  return { text: text.join("\n"), format };
}

// Keep the native caret inside list text. Inserting non-editable buttons into
// list items breaks browser line splitting and keyboard navigation.
export function syncChecks(editor: HTMLElement) {
  for (const item of editor.querySelectorAll("li[role=checkbox],ul[data-tasks]>li")) {
    if (item.parentElement?.hasAttribute("data-tasks")) {
      item.setAttribute("role", "checkbox");
      if (!item.hasAttribute("aria-checked")) item.setAttribute("aria-checked", "false");
    } else {
      item.removeAttribute("role");
      item.removeAttribute("aria-checked");
    }
  }
}

export function listAtCaret(editor: HTMLElement) {
  const anchor = document.getSelection()?.anchorNode;
  if (!anchor || !editor.contains(anchor)) return null;
  const element = anchor instanceof Element ? anchor : anchor.parentElement;
  return element?.closest("ul") ?? null;
}
