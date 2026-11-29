import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [tool, ...args] = process.argv.slice(2);
if (!tool) {
  console.error("Usage: node scripts/run-tool.mjs <unslop> [...args]");
  process.exit(1);
}

const binary = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "tools",
  process.platform === "win32" ? `${tool}.exe` : tool,
);

if (!fs.existsSync(binary)) {
  console.error(`✖ ${path.basename(binary)} is missing. Run \`pnpm tools:install\` first.`);
  process.exit(1);
}

const child = spawn(binary, args, { stdio: "inherit" });
child.on("error", (error) => {
  console.error(error.message);
  process.exit(1);
});
child.on("close", (code) => process.exit(code ?? 0));
