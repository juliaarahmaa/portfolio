import { createServer } from "node:http";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import next from "next";
import { notesAPI } from "../worker.ts";

const flags = process.argv.slice(2);
const index = flags.findIndex((value) => value === "-p" || value === "--port");
const port = Number((index >= 0 && flags[index + 1]) || process.env.PORT || 3000);
const hostname = "127.0.0.1";
const app = next({ dev: true, hostname, port });
await app.prepare();
const handle = app.getRequestHandler();
const path = ".notes/notes.txt";
const read = () => {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
};
let attempts = [];
const localStore = {
  async read() {
    const data = read();
    return { contents: data ?? "", version: data };
  },
  async write(text, version) {
    // A synchronous compare and rename keeps competing saves atomic in this local process.
    if (read() !== version) return false;
    mkdirSync(".notes", { recursive: true });
    writeFileSync(path + ".tmp", text, { mode: 0o600 });
    renameSync(path + ".tmp", path);
    return true;
  },
  async allowLogin() {
    attempts = attempts.filter((t) => t > Date.now() - 60000);
    if (attempts.length >= 6) return false;
    attempts.push(Date.now());
    return true;
  },
};
createServer(async (req, res) => {
  if (req.url.split("?")[0] !== "/api/notes") return handle(req, res);
  try {
    if (![hostname + ":" + port, "localhost:" + port].includes(req.headers.host))
      return res.writeHead(403).end();
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 65536) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    const response = await notesAPI(
      new Request("http://" + req.headers.host + "/api/notes", {
        method: req.method,
        headers: req.headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
      process.env,
      localStore,
    );
    res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text());
  } catch {
    res.writeHead(400).end();
  }
}).listen(port, hostname, () => console.log("Julia · http://" + hostname + ":" + port));
