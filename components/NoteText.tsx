import {
  memo,
  useEffectEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { highlights, ink, paragraphs, listAtCaret } from "@/lib/note-format";
import type { FormatLine, Note } from "@/worker";
import { DesktopIcon } from "./DesktopArt";

function styledText(line: string, runs?: FormatLine[1]) {
  if (!line) return <br />;
  if (!runs) return line;
  let at = 0;
  return runs.map(([length, mask]) => {
    let part: ReactNode = line.slice(at, at + length);
    at += length;
    if (mask & ink.bold) part = <b>{part}</b>;
    if (mask & ink.italic) part = <i>{part}</i>;
    if (mask & ink.underline) part = <u>{part}</u>;
    if (mask & ink.strikeThrough) part = <s>{part}</s>;
    const highlight = highlights[(mask >> 4) - 1];
    return (
      <span key={at} style={highlight && { backgroundColor: highlight.color }}>
        {part}
      </span>
    );
  });
}

// The editing host owns its DOM while typing. Only seed it on opening a draft.
export const NoteText = memo(function NoteText({
  note,
  editing = false,
}: {
  note?: Note;
  editing?: boolean;
}) {
  const blocks: ReactNode[] = [];
  const lines = (note?.text ?? "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const format = note?.format?.[i];
    const kind = format?.[0] ?? (i ? "body" : "title");
    const Tag = paragraphs[kind];
    if (Tag === "ol" || Tag === "ul") {
      const items: ReactNode[] = [];
      const tasks = kind === "task" || kind === "done";
      do {
        const row = note?.format?.[i];
        items.push(
          <li
            key={i}
            role={tasks ? "checkbox" : undefined}
            aria-checked={tasks ? row?.[0] === "done" : undefined}
            aria-readonly={tasks && !editing ? true : undefined}
          >
            {styledText(lines[i], row?.[1])}
          </li>,
        );
        i++;
      } while (
        tasks
          ? ["task", "done"].includes(note?.format?.[i]?.[0] ?? "")
          : note?.format?.[i]?.[0] === kind
      );
      i--;
      blocks.push(
        <Tag key={i} data-tasks={tasks ? "" : undefined}>
          {items}
        </Tag>,
      );
    } else blocks.push(<Tag key={i}>{styledText(lines[i], format?.[1])}</Tag>);
  }
  return <>{blocks}</>;
});

export function TaskProgress({ format }: { format?: FormatLine[] }) {
  const tasks = format?.filter(([kind]) => kind === "task" || kind === "done") ?? [];
  if (!tasks.length) return null;
  const done = tasks.filter(([kind]) => kind === "done").length;
  return (
    <div className="task-progress" role="status">
      <progress aria-label="Tugas selesai" max={tasks.length} value={done} />
      {done} dari {tasks.length} selesai
    </div>
  );
}

const styles = [
  ["title", "Judul"],
  ["heading", "Tajuk"],
  ["subheading", "Subjudul"],
  ["body", "Isi"],
  ["quote", "Kutipan"],
] as const;
const marks = [
  ["bold", "Tebal", "B"],
  ["italic", "Miring", "I"],
  ["underline", "Garis bawah", "U"],
  ["strikeThrough", "Coret", "S"],
] as const;

export function FormatTools({
  editor,
  changed,
  disabled,
}: {
  editor: RefObject<HTMLDivElement | null>;
  changed: () => void;
  disabled: boolean;
}) {
  const [open, toggle] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const bar = useRef<HTMLDivElement>(null);
  const range = useRef<Range | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  function remember() {
    const selection = document.getSelection();
    if (
      selection?.rangeCount &&
      editor.current?.contains(selection.getRangeAt(0).commonAncestorContainer)
    ) {
      range.current = selection.getRangeAt(0).cloneRange();
      const current = marks
        .filter(([id]) => document.queryCommandState(id))
        .map(([id]) => String(id));
      const list = listAtCaret(editor.current);
      if (list) current.push(list.hasAttribute("data-tasks") ? "checklist" : "insertUnorderedList");
      current.push(document.queryCommandValue("formatBlock").toLowerCase());
      setSelected((before) => (before.join() === current.join() ? before : current));
    }
  }
  const selectionChanged = useEffectEvent(remember);
  useEffect(() => {
    document.addEventListener("selectionchange", selectionChanged);
    return () => document.removeEventListener("selectionchange", selectionChanged);
  }, []);
  useLayoutEffect(() => {
    const menu = panel.current;
    if (!menu || !open) return;
    const viewport = window.visualViewport;
    function positionMenu() {
      if (!menu) return;
      const tools = bar.current!.closest(".note-tools")!.getBoundingClientRect();
      const paper = editor.current!.getBoundingClientRect();
      const visibleEnd = Math.min(
        paper.bottom,
        viewport ? viewport.offsetTop + viewport.height : innerHeight,
      );
      const space = visibleEnd - tools.bottom - 8;
      const pointer = range.current?.getBoundingClientRect();
      // On a phone use whichever side of the selection leaves the text visible.
      const lower = tools.width < 700 && (!pointer || pointer.top < tools.bottom + space / 2);
      menu.style.maxHeight = Math.max(90, space) + "px";
      menu.style.top =
        (lower ? Math.max(tools.bottom, visibleEnd - menu.offsetHeight - 4) : tools.bottom - 3) -
        tools.top +
        "px";
    }
    positionMenu();
    viewport?.addEventListener("resize", positionMenu);
    window.addEventListener("resize", positionMenu);
    return () => {
      viewport?.removeEventListener("resize", positionMenu);
      window.removeEventListener("resize", positionMenu);
    };
  }, [open, editor]);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (!bar.current?.contains(event.target as Node)) toggle(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      toggle(false);
      trigger.current?.focus();
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);

  function apply(command: string, value = "") {
    const el = editor.current;
    if (!el || disabled) return;
    const saved = document.activeElement === el ? null : range.current;
    el.focus({ preventScroll: true });
    const selection = document.getSelection();
    if (selection && saved && el.contains(saved.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(saved);
    }
    // Native editing commands keep the system undo stack and keyboard shortcuts.
    if (command === "checklist" || command === "insertUnorderedList") {
      const before = listAtCaret(el);
      const tasks = command === "checklist";
      if (before && before.hasAttribute("data-tasks") !== tasks) {
        before.toggleAttribute("data-tasks", tasks);
      } else {
        document.execCommand("insertUnorderedList", false);
        if (tasks && !before) listAtCaret(el)?.setAttribute("data-tasks", "");
      }
    } else document.execCommand(command, false, value);
    remember();
    changed();
    toggle(false);
  }
  function show() {
    toggle(!open);
  }
  return (
    <div ref={bar} className="note-format" onMouseDown={(e) => e.preventDefault()}>
      <button
        ref={trigger}
        disabled={disabled}
        className="note-aa"
        aria-label="Format teks"
        title="Format teks"
        aria-expanded={open}
        onClick={show}
      >
        Aa
      </button>
      <span className="quick-marks">
        {marks.slice(0, 3).map(([id, label, text]) => (
          <button
            key={id}
            disabled={disabled}
            aria-label={label}
            title={label + " (⌘ / Ctrl + " + text + ")"}
            data-mark={id}
            aria-pressed={selected.includes(id)}
            onClick={() => apply(id)}
          >
            {text}
          </button>
        ))}
        <button
          disabled={disabled}
          className="marker-tool"
          aria-label="Sorot cepat"
          title="Sorot kuning"
          onClick={() => apply("hiliteColor", highlights[0].color)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m5 14 9-10q1.5-1.5 3 0l3 3q1.5 1.5 0 3l-10 9-5-5Zm3-3 5 5m-7-1-3 4h6" />
            <path d="M3 22h18" stroke="var(--gold)" strokeWidth="3" />
          </svg>
        </button>
      </span>
      <button
        disabled={disabled}
        aria-label="Daftar tugas"
        title="Daftar tugas"
        aria-pressed={selected.includes("checklist")}
        onClick={() => apply("checklist")}
      >
        <DesktopIcon name="checklist" />
      </button>
      <button
        disabled={disabled}
        aria-label="Daftar berpoin"
        aria-pressed={selected.includes("insertUnorderedList")}
        title="Daftar berpoin"
        onClick={() => apply("insertUnorderedList")}
      >
        <DesktopIcon name="list" />
      </button>
      {open && (
        <div ref={panel} className="format-panel" role="group" aria-label="Gaya teks">
          <div className="format-marks">
            {marks.slice(3).map(([id, label]) => (
              <button
                key={id}
                aria-label={label}
                title={label}
                data-mark={id}
                aria-pressed={selected.includes(id)}
                onClick={() => apply(id)}
              >
                Coret
              </button>
            ))}
            <button onClick={() => apply("removeFormat")}>Hapus format</button>
          </div>
          <div className="format-colors">
            <span>Sorotan</span>
            {highlights.map(({ color, label }) => (
              <button
                key={color}
                aria-label={"Sorot " + label.toLowerCase()}
                title={label}
                onClick={() => apply("hiliteColor", color)}
              >
                <span style={{ backgroundColor: color }} />
              </button>
            ))}
          </div>
          <div className="format-paragraphs">
            {styles.map(([id, label]) => (
              <button
                key={id}
                data-style={id}
                aria-pressed={selected.includes(paragraphs[id])}
                onClick={() => apply("formatBlock", paragraphs[id])}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="format-lists">
            <button onClick={() => apply("insertUnorderedList")}>
              <DesktopIcon name="list" />
              Poin
            </button>
            <button onClick={() => apply("insertOrderedList")}>
              <span aria-hidden="true">1.</span>Nomor
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
