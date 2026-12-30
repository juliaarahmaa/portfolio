import { useEffect, useEffectEvent, useRef, useState, useImperativeHandle, type Ref } from "react";
import { FormatTools, NoteText, TaskProgress } from "./NoteText";
import { readNote, syncChecks } from "@/lib/note-format";
import type { Note, FormatLine, Visibility } from "@/worker";
import { AppArt, DesktopIcon, type DesktopSymbol } from "./DesktopArt";

type Collection = { notes: Note[]; unlocked: boolean; expiresAt?: number };
class LoginRequired extends Error {}
export type NotesGuard = { canClose: () => boolean };
type Action = "unlock" | "lock" | "save" | "delete";
const displayDate = (time: number) =>
  new Date(time).toLocaleString("id-ID", { dateStyle: "long", timeStyle: "short" });
function group(time: number) {
  const now = new Date();
  const days = (now.setHours(0, 0, 0, 0) - time) / 86400000;
  if (days <= 0) return "Hari ini";
  if (days <= 1) return "Kemarin";
  if (days <= 7) return "7 hari terakhir";
  if (days <= 30) return "30 hari terakhir";
  return new Date(time).toLocaleString("id-ID", { month: "long", year: "numeric" });
}
async function request(command?: object, signal?: AbortSignal): Promise<Collection> {
  const res = await fetch("/api/notes", {
    signal,
    cache: "no-store",
    ...(command
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(command),
        }
      : {}),
  });
  if (res.status === 404 && process.env.NODE_ENV === "development")
    throw Error("API Catatan tidak ditemukan. Jalankan server proyek dengan pnpm dev.");
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw Error("Layanan catatan belum tersedia.");
  const data = await res.json();
  if (res.status === 401) throw new LoginRequired(data.error);
  if (!res.ok) throw Error(data.error);
  return data;
}
function Tool({
  icon,
  label,
  onClick,
  disabled,
}: {
  icon: DesktopSymbol;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button aria-label={label} title={label} disabled={disabled} onClick={onClick}>
      <DesktopIcon name={icon} />
    </button>
  );
}
export default function Notes({ guard, close }: { guard: Ref<NotesGuard>; close: () => void }) {
  const composeAfterLogin = useRef(false);
  const [collection, update] = useState<Collection>({ notes: [], unlocked: false });
  const { notes, unlocked } = collection;
  const [attempt, retry] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [pending, wait] = useState(true);
  const [error, report] = useState("");
  const [needle, search] = useState("");
  const [selected, select] = useState<string | null>(null);
  const [draft, write] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [seed, setSeed] = useState<Note>();
  const paused = useRef<Note | undefined>(undefined);
  const channel = useRef<BroadcastChannel | null>(null);
  const [format, setFormat] = useState<FormatLine[]>();
  const [editing, edit] = useState(false);
  const [detail, showDetail] = useState(false);
  const [hidden, collapse] = useState(false);
  const [prompt, ask] = useState<"unlock" | "delete" | "cancel" | "close" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const active = notes.find((n) => n.id === selected);
  const dirty =
    editing &&
    (visibility !== (active?.visibility ?? "private") ||
      draft !== (active?.text ?? "") ||
      (!!draft && JSON.stringify(format) !== JSON.stringify(active?.format)));
  const canSave = !!draft.trim() && draft.length <= 10000 && !pending;
  useImperativeHandle(guard, () => ({
    canClose() {
      if (dirty) {
        ask("close");
        return false;
      }
      return !pending || !editing;
    },
  }));
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const matches = notes.filter((n) =>
    n.text.toLocaleLowerCase("id").includes(needle.trim().toLocaleLowerCase("id")),
  );
  const showNote = (id: string | null) => {
    select(id);
    edit(false);
    showDetail(!!id);
    report("");
  };
  function lockEditor(keepDraft: boolean) {
    paused.current =
      keepDraft && dirty
        ? { id: active?.id ?? "", updated: active?.updated ?? 0, text: draft, format, visibility }
        : undefined;
    composeAfterLogin.current = false;
    update((old) => ({
      unlocked: false,
      notes: old.notes.filter((n) => n.visibility === "public"),
    }));
    setSeed(undefined);
    write("");
    setFormat(undefined);
    setVisibility("private");
    search("");
    collapse(false);
    showNote(null);
    ask(null);
    if (paused.current) report("Buka akses editor untuk melanjutkan draf.");
  }
  const onSessionEnd = useEffectEvent(() => {
    if (unlocked) lockEditor(true);
  });
  useEffect(() => {
    if (!unlocked || !collection.expiresAt) return;
    const until = collection.expiresAt;
    const timer = window.setTimeout(() => onSessionEnd(), Math.max(0, until - Date.now()));
    const check = () => {
      if (Date.now() >= until) onSessionEnd();
    };
    document.addEventListener("visibilitychange", check);
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("julia-notes");
      channel.current.onmessage = (e) => {
        if (e.data === "lock") onSessionEnd();
      };
    }
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
      channel.current?.close();
      channel.current = null;
    };
  }, [unlocked, collection.expiresAt]);
  useEffect(() => {
    const controller = new AbortController();
    request(undefined, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        update(data);
        setLoaded(true);
        select(data.notes[0]?.id ?? null);
      })
      .catch((err) => {
        if (!controller.signal.aborted)
          report(
            err instanceof TypeError ? "Tidak dapat terhubung ke layanan catatan." : err.message,
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) wait(false);
      });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => {
    if (prompt) dialog.current?.showModal();
    else dialog.current?.close();
  }, [prompt]);
  useEffect(() => {
    if (editing) field.current?.focus();
  }, [editing]);
  function begin(note?: Note) {
    if (!unlocked) {
      composeAfterLogin.current = true;
      ask("unlock");
      return;
    }
    startEditing(note);
  }
  function startEditing(note?: Note, initial = note) {
    search("");
    report("");
    select(note?.id ?? null);
    setSeed(initial);
    setVisibility(initial?.visibility ?? "private");
    write(initial?.text ?? "");
    setFormat(initial?.format);
    edit(true);
    showDetail(true);
  }
  async function run(action: Action, code?: string) {
    if (pending) return;
    report("");
    wait(true);
    try {
      const data = await request({
        action,
        code,
        ...(action === "delete" || action === "save"
          ? {
              id: active?.id,
              updated: active?.updated,
              text: action === "save" ? draft : undefined,
              format: action === "save" ? format : undefined,
              visibility: action === "save" ? visibility : undefined,
            }
          : {}),
      });
      if (action === "lock") {
        channel.current?.postMessage("lock");
        lockEditor(false);
      }
      update(data);
      ask(null);
      if (action === "unlock" && paused.current) {
        const draft = paused.current;
        paused.current = undefined;
        const original = data.notes.find((n) => n.id === draft.id && n.updated === draft.updated);
        startEditing(original, original ? draft : { ...draft, visibility: "private" });
        if (draft.id && !original)
          report("Versi asli berubah. Draf dibuka sebagai salinan privat.");
      } else if (action === "unlock" && composeAfterLogin.current) {
        composeAfterLogin.current = false;
        startEditing();
      } else if (action === "unlock" && !active) {
        select(data.notes[0]?.id ?? null);
      }
      if (action === "save") {
        showNote(data.notes[0].id);
        search("");
      }
      if (action === "delete") {
        showNote(null);
        select(data.notes[0]?.id ?? null);
        search("");
      }
    } catch (err) {
      if (err instanceof LoginRequired && action !== "unlock") {
        lockEditor(true);
        ask("unlock");
      }
      report(err instanceof Error ? err.message : "Tidak dapat terhubung.");
    } finally {
      wait(false);
    }
  }
  function toggleTask(item: Element) {
    if (pending) return;
    item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"));
    sync();
  }
  function sync() {
    if (!field.current) return;
    syncChecks(field.current);
    const note = readNote(field.current);
    write(note.text);
    setFormat(note.format);
  }
  function cancel() {
    report("");
    ask(null);
    edit(false);
    showDetail(!!active);
  }
  function back() {
    if (dirty) {
      ask("cancel");
      return;
    }
    cancel();
    showDetail(false);
    collapse(false);
  }
  return (
    <div
      className="notebook"
      data-editing={editing}
      data-detail={detail}
      data-hidden={hidden}
      onKeyDown={(e) => {
        if (prompt) return;
        if (e.key === "Escape" && (editing || detail)) {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && editing) {
          e.preventDefault();
          if (canSave) void run("save");
        }
      }}
    >
      <div className="handle note-tools">
        <div className="note-heading">
          <button
            className="notes-collapse"
            aria-label={hidden ? "Tampilkan daftar" : "Sembunyikan daftar"}
            onClick={() => collapse(!hidden)}
          >
            <DesktopIcon name="sidebar" />
          </button>
          <button
            data-back={detail}
            className="notes-back"
            aria-label="Daftar catatan"
            onClick={back}
          >
            <DesktopIcon name="left" />
          </button>
          <span>
            Catatan<small>{notes.length} catatan</small>
          </span>
        </div>
        <div className="note-group">
          {!editing && (
            <Tool
              icon={unlocked ? "unlock" : "lock"}
              label={unlocked ? "Kunci editor" : "Buka akses editor"}
              disabled={pending || !loaded}
              onClick={() => {
                composeAfterLogin.current = false;
                if (unlocked) void run("lock");
                else ask("unlock");
              }}
            />
          )}
          {!editing && (
            <Tool
              icon="compose"
              label="Catatan baru"
              disabled={pending || !loaded}
              onClick={() => begin()}
            />
          )}
          {editing ? (
            <FormatTools editor={field} changed={sync} disabled={pending} />
          ) : (
            active &&
            unlocked && (
              <>
                <button onClick={() => begin(active)}>Edit</button>
                <Tool icon="trash" label="Hapus catatan" onClick={() => ask("delete")} />
              </>
            )
          )}
        </div>
        {editing ? (
          <div className="note-actions">
            <button onClick={back} disabled={pending}>
              Batal
            </button>
            <button className="note-save" disabled={!canSave} onClick={() => void run("save")}>
              {visibility === "public" && active?.visibility !== "public" ? "Terbitkan" : "Simpan"}
            </button>
          </div>
        ) : (
          <label className="note-search">
            <DesktopIcon name="search" />
            <input
              type="search"
              value={needle}
              placeholder="Cari"
              aria-label="Cari catatan"
              onChange={(e) => {
                search(e.target.value);
                collapse(false);
              }}
            />
          </label>
        )}
      </div>
      <div className="note-columns">
        <aside aria-label="Daftar catatan" inert={hidden}>
          {matches.map((note, index) => {
            const [title, ...body] = note.text.trimStart().split("\n");
            const label = group(note.updated);
            return (
              <div key={note.id}>
                {(!index || label !== group(matches[index - 1].updated)) && <h3>{label}</h3>}
                <button
                  className="note-row"
                  aria-current={note.id === selected}
                  disabled={editing || pending}
                  onClick={() => showNote(note.id)}
                >
                  <b>{title}</b>
                  <span>
                    {new Date(note.updated).toLocaleDateString("id-ID")}　{body.join(" ")}
                  </span>
                  <small>
                    <DesktopIcon name={note.visibility === "private" ? "lock" : "folder"} />
                    {unlocked ? (note.visibility === "private" ? "Privat" : "Publik") : "Catatan"}
                  </small>
                </button>
              </div>
            );
          })}
          {!matches.length && !pending && loaded && (
            <div className="note-blank">
              <DesktopIcon name="folder" />
              {needle ? "Tidak ada hasil" : "Tidak ada catatan di folder ini"}
            </div>
          )}
        </aside>
        <section className="note-paper" key={selected ?? "new"}>
          {editing ? (
            <div className="note-access" role="group" aria-label="Akses catatan">
              {(["private", "public"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={visibility === value}
                  disabled={pending}
                  onClick={() => setVisibility(value)}
                >
                  <DesktopIcon name={value === "private" ? "lock" : "globe"} />
                  {value === "private" ? "Privat" : "Publik"}
                </button>
              ))}
            </div>
          ) : (
            active && (
              <time>
                {active.visibility === "private" && "Privat · "}
                {displayDate(active.updated)}
              </time>
            )
          )}
          <TaskProgress format={editing ? format : active?.format} />
          {editing ? (
            <>
              <div
                ref={field}
                className="note-body"
                role="textbox"
                aria-multiline="true"
                aria-label="Isi catatan"
                aria-readonly={pending}
                contentEditable={!pending}
                suppressContentEditableWarning
                spellCheck
                onInput={sync}
                onClick={(event) => {
                  const item =
                    event.target instanceof Element
                      ? event.target.closest("li[role=checkbox]")
                      : null;
                  if (!item) return;
                  if (
                    event.clientX - item.getBoundingClientRect().left <
                    parseFloat(getComputedStyle(item).paddingLeft)
                  )
                    toggleTask(item);
                }}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || (!event.metaKey && !event.ctrlKey)) return;
                  const node = window.getSelection()?.anchorNode;
                  const item = (node instanceof Element ? node : node?.parentElement)?.closest(
                    "li[role=checkbox]",
                  );
                  if (item && event.currentTarget.contains(item)) {
                    event.preventDefault();
                    toggleTask(item);
                  }
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  if (!pending)
                    document.execCommand(
                      "insertText",
                      false,
                      e.clipboardData.getData("text/plain"),
                    );
                }}
                onDrop={(e) => e.preventDefault()}
              >
                <NoteText note={seed} editing />
              </div>
              <small className="note-foot">
                <span aria-live="polite">
                  {visibility === "private"
                    ? "Hanya dengan kode akses."
                    : "Semua pengunjung bisa membaca."}
                </span>
                <span role={draft.length > 10000 ? "alert" : undefined}>
                  {draft.length.toLocaleString("id-ID")} / 10.000
                </span>
              </small>
            </>
          ) : active ? (
            <article tabIndex={0} className="note-body">
              <NoteText note={active} />
            </article>
          ) : (
            <div className="note-blank">
              <AppArt app="notes" />
              <h2>
                {pending
                  ? "Memuat catatan…"
                  : !loaded
                    ? "Catatan belum dimuat"
                    : notes.length
                      ? "Pilih catatan"
                      : "Belum ada catatan"}
              </h2>
              {unlocked && <button onClick={() => begin()}>Tulis catatan</button>}
            </div>
          )}
        </section>
      </div>
      {error && !prompt && (
        <p className="note-error" role="alert">
          {error}
          {!loaded && (
            <button
              type="button"
              onClick={() => {
                report("");
                wait(true);
                retry((n) => n + 1);
              }}
            >
              Coba lagi
            </button>
          )}
        </p>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="notes-question"
        onCancel={(e) => {
          e.preventDefault();
          if (!pending) {
            ask(null);
            report("");
          }
        }}
      >
        {prompt && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (prompt === "close") {
                cancel();
                close();
              } else if (prompt === "cancel") cancel();
              else
                void run(
                  prompt,
                  prompt === "unlock"
                    ? String(new FormData(e.currentTarget).get("code"))
                    : undefined,
                );
            }}
          >
            <AppArt app="notes" />
            <h2 id="notes-question">
              {prompt === "unlock"
                ? "Akses editor Julia"
                : prompt === "delete"
                  ? "Hapus catatan ini?"
                  : "Buang perubahan?"}
            </h2>
            {prompt === "unlock" && (
              <input
                name="code"
                type="password"
                aria-label="Kode akses"
                required
                placeholder="Kode akses"
                autoComplete="current-password"
              />
            )}
            {error && <p role="alert">{error}</p>}
            <div>
              <button
                type="button"
                disabled={pending}
                onClick={() => {
                  ask(null);
                  report("");
                }}
              >
                Batal
              </button>
              <button disabled={pending} type="submit">
                {prompt === "unlock" ? "Masuk" : prompt === "delete" ? "Hapus" : "Buang"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
