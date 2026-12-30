const paragraphStyles = [
  "title",
  "heading",
  "subheading",
  "body",
  "quote",
  "bullet",
  "number",
  "task",
  "done",
] as const;
// Run lengths use UTF-16 offsets, like browser selections. The low four bits are
// bold, italic, underline and strike. The next two select the highlight colour.
export type FormatLine = [(typeof paragraphStyles)[number], [length: number, mask: number][]];
export type Visibility = "public" | "private";
export type Note = {
  id: string;
  text: string;
  updated: number;
  format?: FormatLine[];
  visibility: Visibility;
};

function validFormat(text: string, format: unknown): format is FormatLine[] {
  const lines = text.split("\n");
  if (!Array.isArray(format) || format.length !== lines.length) return false;
  return format.every((line, index) => {
    if (
      !Array.isArray(line) ||
      line.length !== 2 ||
      !paragraphStyles.includes(line[0]) ||
      !Array.isArray(line[1])
    )
      return false;
    let remaining = lines[index].length;
    for (const run of line[1]) {
      if (!Array.isArray(run) || run.length !== 2) return false;
      const [length, mask] = run;
      if (
        !Number.isInteger(length) ||
        length <= 0 ||
        length > remaining ||
        !Number.isInteger(mask) ||
        mask < 0 ||
        mask > 63
      )
        return false;
      remaining -= length;
    }
    return remaining === 0;
  });
}
type Secrets = { NOTES_ACCESS_CODE?: string; NOTES_SESSION_SECRET?: string };
type Store = {
  read(): Promise<{ contents: string; version: string | null }>;
  write(contents: string, version: string | null): Promise<boolean>;
  allowLogin(): Promise<boolean>;
};
const lifetime = 60 * 60;
const cookieName = "julia_notes";
const encoder = new TextEncoder();

function reply(data: object, status = 200, cookie?: string) {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(data, { status, headers });
}

async function handle(request: Request, env: Secrets, store: Store) {
  const url = new URL(request.url);
  const secure = url.protocol === "https:";
  const secret = env.NOTES_SESSION_SECRET;
  const code = env.NOTES_ACCESS_CODE;
  const configured = !!secret && secret.length >= 32 && !!code;
  const key = configured
    ? await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign", "verify"],
      )
    : null;
  const sign = async (value: string) =>
    new Uint8Array(await crypto.subtle.sign("HMAC", key!, encoder.encode(value)));
  const verify = (value: string, signature: Uint8Array<ArrayBuffer>) =>
    crypto.subtle.verify("HMAC", key!, signature, encoder.encode(value));
  const cookie = (token: string) =>
    cookieName +
    "=" +
    token +
    "; HttpOnly; SameSite=Strict; Path=/api/notes; Max-Age=" +
    (token ? lifetime : 0) +
    (secure ? "; Secure" : "");
  const token =
    request.headers
      .get("Cookie")
      ?.split(/;\s*/)
      .find((c) => c.startsWith(cookieName + "="))
      ?.slice(cookieName.length + 1) ?? "";
  const [expiry, signature] = token.split(".");
  let expiresAt = Number(expiry);
  const session = (expiry: string) => "session:" + expiry + ":" + code;
  let unlocked =
    !!key &&
    /^\d{13}\.[\da-f]{64}$/.test(token) &&
    expiresAt > Date.now() &&
    (await verify(
      session(expiry),
      Uint8Array.from(signature.match(/../g)!, (pair) => parseInt(pair, 16)),
    ));

  let command: Record<string, unknown> = {};
  let setCookie: string | undefined;
  if (request.method === "POST") {
    if (
      request.headers.get("Origin") !== url.origin ||
      request.headers.get("Content-Type")?.split(";")[0] !== "application/json"
    )
      return reply({ error: "Permintaan ditolak." }, 403);
    if (!key) return reply({ error: "Akses editor belum dikonfigurasi." }, 503);
    if (Number(request.headers.get("Content-Length")) > 65536)
      return reply({ error: "Catatan terlalu panjang." }, 413);
    try {
      const reader = request.body?.getReader();
      if (!reader) throw Error();
      const decoder = new TextDecoder();
      let raw = "",
        size = 0;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        size += value.length;
        if (size > 65536) {
          await reader.cancel();
          return reply({ error: "Catatan terlalu panjang." }, 413);
        }
        raw += decoder.decode(value, { stream: true });
      }
      command = JSON.parse(raw + decoder.decode());
      if (!command || typeof command !== "object") throw Error();
    } catch {
      return reply({ error: "Format tidak dikenali." }, 400);
    }
    if (command.action === "unlock") {
      if (!(await store.allowLogin()))
        return reply({ error: "Terlalu banyak percobaan. Tunggu satu menit." }, 429);
      if (
        typeof command.code !== "string" ||
        !(await verify("code:" + command.code, await sign("code:" + code)))
      )
        return reply({ error: "Kode akses salah." }, 401);
      expiresAt = Date.now() + lifetime * 1000;
      const until = String(expiresAt);
      const mac = await sign(session(until));
      setCookie = cookie(
        until + "." + Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join(""),
      );
      unlocked = true;
    } else if (command.action === "lock") {
      setCookie = cookie("");
      unlocked = false;
    } else if (!unlocked)
      return reply({ error: "Masukkan kode akses untuk menyimpan perubahan." }, 401);
    else if (command.action !== "save" && command.action !== "delete")
      return reply({ error: "Perintah tidak dikenal." }, 400);
  } else if (request.method !== "GET") return reply({ error: "Metode tidak didukung." }, 405);

  const { contents, version } = await store.read();
  const notes: Note[] = contents
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      // Notes saved before access options existed were explicitly public.
      const note: Note = JSON.parse(line);
      if (note.visibility === undefined) note.visibility = "public";
      return note;
    });
  if (command.action === "save" || command.action === "delete") {
    const { id, updated, text, format } = command;
    const index = notes.findIndex((n) => n.id === id);
    const conflict = () =>
      reply(
        { error: "Catatan berubah di perangkat lain. Salin draf, lalu buka kembali Catatan." },
        409,
      );
    if (
      (id !== undefined || command.action === "delete") &&
      (index < 0 || notes[index].updated !== updated)
    )
      return conflict();
    const previous = notes[index];
    if (index >= 0) notes.splice(index, 1);
    if (command.action === "save") {
      const visibility =
        command.visibility === undefined ? (previous?.visibility ?? "private") : command.visibility;
      if (visibility !== "private" && visibility !== "public")
        return reply({ error: "Pilih akses Privat atau Publik." }, 400);
      if (typeof text !== "string" || !text.trim() || text.length > 10000)
        return reply({ error: "Isi catatan harus 1 hingga 10.000 karakter." }, 400);
      if (format !== undefined && !validFormat(text, format))
        return reply({ error: "Format catatan tidak sesuai dengan teks." }, 400);
      notes.unshift({
        id: typeof id === "string" ? id : crypto.randomUUID(),
        text: format ? text : text.trim(),
        format,
        visibility,
        updated: Math.max(Date.now(), (previous?.updated ?? 0) + 1),
      });
    }
    const data = notes.map((note) => JSON.stringify(note)).join("\n");
    if (data.length > 2000000) return reply({ error: "Berkas catatan penuh." }, 413);
    if (!(await store.write(data, version))) return conflict();
  }
  return reply(
    unlocked
      ? { notes, unlocked, expiresAt }
      : { notes: notes.filter((note) => note.visibility === "public"), unlocked },
    200,
    setCookie,
  );
}

export async function notesAPI(request: Request, env: Secrets, store: Store) {
  try {
    return await handle(request, env, store);
  } catch {
    return reply({ error: "Penyimpanan tidak tersedia. Coba lagi nanti." }, 503);
  }
}

type Environment = Secrets & {
  ASSETS: { fetch(request: Request): Promise<Response> };
  NOTES: {
    get(key: string): Promise<{ etag: string; text(): Promise<string> } | null>;
    put(
      key: string,
      value: string,
      options: { onlyIf: { etagMatches: string } | { etagDoesNotMatch: string } },
    ): Promise<unknown>;
  };
  NOTES_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const worker = {
  fetch(request: Request, env: Environment) {
    if (new URL(request.url).pathname !== "/api/notes") return env.ASSETS.fetch(request);
    const name = "notes.txt";
    return notesAPI(request, env, {
      async read() {
        const file = await env.NOTES.get(name);
        return { contents: file ? await file.text() : "", version: file?.etag ?? null };
      },
      async write(value, version) {
        return !!(await env.NOTES.put(name, value, {
          onlyIf: version ? { etagMatches: version } : { etagDoesNotMatch: "*" },
        }));
      },
      async allowLogin() {
        return (
          await env.NOTES_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" })
        ).success;
      },
    });
  },
};

export default worker;
