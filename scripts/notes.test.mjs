import test from "node:test";
import assert from "node:assert/strict";
import { notesAPI } from "../worker.ts";

test("public reads, protected writes and stale drafts", async () => {
  const env = { NOTES_ACCESS_CODE: crypto.randomUUID(), NOTES_SESSION_SECRET: crypto.randomUUID() };
  let file = "",
    revision = 0;
  const store = {
    read: async () => ({ contents: file, version: String(revision) }),
    write: async (text, version) => {
      if (String(revision) !== version) return false;
      file = text;
      revision++;
      return true;
    },
    allowLogin: async () => true,
  };
  const base = "https://example.test";
  const api = (command, cookie = "", origin = base) =>
    notesAPI(
      new Request(base + "/api/notes", {
        method: command ? "POST" : "GET",
        headers: { "Content-Type": "application/json", origin, cookie },
        body: JSON.stringify(command),
      }),
      env,
      store,
    );
  const create = { action: "save", text: "Title\nTwo lines" };
  assert.equal((await api(create)).status, 401);
  assert.equal((await api({ action: "delete" })).status, 401);
  assert.equal((await api({ action: "unlock", code: "" })).status, 401);
  const login = await api({ action: "unlock", code: env.NOTES_ACCESS_CODE });
  const cookie = login.headers.get("Set-Cookie");
  assert.match(cookie, /HttpOnly; SameSite=Strict.*Secure/);
  const token = cookie.split(";")[0];
  assert.equal((await api(create, token + "0")).status, 401);
  assert.equal((await api(create, token, "https://other.test")).status, 403);
  const saved = await (await api(create, token)).json();
  assert.equal(saved.notes[0].text, create.text);
  assert.equal(saved.unlocked, true);
  assert.deepEqual(await (await api()).json(), { notes: saved.notes, unlocked: false });
  const edit = {
    action: "save",
    ...saved.notes[0],
    text: "Edited",
    updated: saved.notes[0].updated,
  };
  await new Promise((resolve) => setTimeout(resolve, 4));
  const updated = await (await api(edit, token)).json();
  assert.equal(updated.notes[0].text, "Edited");
  assert.equal((await api(edit, token)).status, 409);
  assert.equal((await api({ action: "delete", ...updated.notes[0] }, token)).status, 200);
  assert.equal(file, "");
  assert.match((await api({ action: "lock" }, token)).headers.get("Set-Cookie"), /Max-Age=0/);
  store.allowLogin = async () => false;
  assert.equal((await api({ action: "unlock", code: env.NOTES_ACCESS_CODE })).status, 429);
});
