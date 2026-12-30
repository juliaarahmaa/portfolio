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
  const create = { action: "save", text: "Title\nTwo lines", visibility: "public" };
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
    format: [
      [
        "heading",
        [
          [3, 17],
          [3, 0],
        ],
      ],
    ],
    updated: saved.notes[0].updated,
  };
  await new Promise((resolve) => setTimeout(resolve, 4));
  for (const line of [
    ["script", [[6, 0]]],
    ["body", [[6, 64]]],
    ["title", [[1, 0]]],
    ["title", [[6, 0, "html"]]],
  ]) {
    assert.equal((await api({ ...edit, format: [line] }, token)).status, 400);
  }
  const updated = await (await api(edit, token)).json();
  assert.equal(updated.notes[0].text, "Edited");
  assert.deepEqual((await (await api()).json()).notes[0].format, edit.format);
  assert.equal((await api(edit, token)).status, 409);
  const tasks = {
    action: "save",
    ...updated.notes[0],
    text: "A\nB",
    format: [
      ["task", [[1, 1]]],
      ["done", [[1, 0]]],
    ],
  };
  const checklist = await (await api(tasks, token)).json();
  assert.deepEqual((await (await api()).json()).notes[0].format, tasks.format);
  assert.equal((await api({ ...tasks, updated: checklist.notes[0].updated })).status, 401);
  assert.equal((await api({ action: "delete", ...checklist.notes[0] }, token)).status, 200);
  assert.equal(file, "");
  const legacy = { id: crypto.randomUUID(), text: "Before", updated: 1 };
  file = JSON.stringify(legacy);
  const hidden = await (await api({ action: "save", text: "Secret" }, token)).json();
  const [privateNote] = hidden.notes;
  assert.equal(privateNote.visibility, "private");
  assert.ok(hidden.expiresAt > Date.now());
  const guest = { notes: [{ ...legacy, visibility: "public" }], unlocked: false };
  assert.deepEqual(await (await api()).json(), guest);
  assert.deepEqual(await (await api(undefined, token + "0")).json(), guest);
  assert.deepEqual(await (await api({ action: "lock" }, token)).json(), guest);
  const publish = { action: "save", ...privateNote, visibility: "public" };
  assert.equal((await api(publish)).status, 401);
  assert.equal((await api({ ...publish, visibility: "other" }, token)).status, 400);
  const published = await (await api(publish, token)).json();
  assert.equal((await (await api()).json()).notes[0].text, "Secret");
  assert.equal(
    (await api({ action: "save", ...published.notes[0], visibility: "private" }, token)).status,
    200,
  );
  assert.deepEqual(await (await api()).json(), guest);
  assert.equal((await api(publish, token)).status, 409);
  assert.match((await api({ action: "lock" }, token)).headers.get("Set-Cookie"), /Max-Age=0/);
  store.allowLogin = async () => false;
  assert.equal((await api({ action: "unlock", code: env.NOTES_ACCESS_CODE })).status, 429);
});
