import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const toolsDir = path.join(root, "tools");
const isWindows = process.platform === "win32";
const require = createRequire(import.meta.url);

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

function antislopAsset() {
  const { platform, arch } = process;
  if (platform === "win32" && arch === "x64") return "antislop-x86_64-pc-windows-msvc.zip";
  if (platform === "darwin" && arch === "arm64") return "antislop-aarch64-apple-darwin.tar.gz";
  if (platform === "darwin" && arch === "x64") return "antislop-x86_64-apple-darwin.tar.gz";
  if (platform === "linux" && arch === "x64") return "antislop-x86_64-unknown-linux-gnu.tar.gz";
  fail(`antislop has no prebuilt binary for ${platform}/${arch}.`);
}

function unslopAsset() {
  const { platform, arch } = process;
  if (platform === "win32" && arch === "x64") return "unslop-windows-x86_64.exe";
  if (platform === "win32" && arch === "arm64") return "unslop-windows-aarch64.exe";
  if (platform === "linux" && arch === "x64") return "unslop-linux-x86_64";
  if (platform === "linux" && arch === "arm64") return "unslop-linux-aarch64";
  if (platform === "darwin" && arch === "arm64") return "unslop-macos-aarch64";
  if (platform === "darwin" && arch === "x64") return "unslop-macos-x86_64";
  fail(`unslop has no prebuilt binary for ${platform}/${arch}.`);
}

async function fetchReleaseAsset(repo, tag, assetName) {
  const response = await fetch(`https://api.github.com/repos/${repo}/releases/tags/${tag}`, {
    headers: { "User-Agent": "porto-julia-tools" },
  });
  if (!response.ok) fail(`Could not read ${repo} release ${tag} (HTTP ${response.status}).`);

  const release = await response.json();
  const asset = release.assets.find((item) => item.name === assetName);
  if (!asset) fail(`${repo} release ${tag} has no asset named ${assetName}.`);
  return asset;
}

async function download(asset, destination) {
  const response = await fetch(asset.browser_download_url, {
    headers: { "User-Agent": "porto-julia-tools" },
    redirect: "follow",
  });
  if (!response.ok) fail(`Download failed for ${asset.name} (HTTP ${response.status}).`);

  const buffer = Buffer.from(await response.arrayBuffer());
  if (asset.digest?.startsWith("sha256:")) {
    const expected = asset.digest.slice("sha256:".length);
    const actual = createHash("sha256").update(buffer).digest("hex");
    if (actual !== expected) fail(`Checksum mismatch for ${asset.name}.`);
  }

  fs.writeFileSync(destination, buffer);
  return destination;
}

function extract(archive, destination) {
  fs.mkdirSync(destination, { recursive: true });
  if (archive.endsWith(".zip")) {
    if (isWindows) {
      execFileSync("powershell", [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath '${archive}' -DestinationPath '${destination}' -Force`,
      ]);
    } else {
      execFileSync("unzip", ["-o", archive, "-d", destination]);
    }
    return;
  }
  execFileSync("tar", ["-xzf", archive, "-C", destination]);
}

async function installAntislop() {
  let packageDir;
  try {
    packageDir = path.dirname(require.resolve("antislop/package.json"));
  } catch {
    console.warn("• antislop is not installed; skipping (run pnpm install first).");
    return;
  }

  const version = JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8")).version;
  const assetName = antislopAsset();
  const asset = await fetchReleaseAsset("skew202/antislop", `v${version}`, assetName);

  const archive = path.join(os.tmpdir(), `antislop-${version}-${assetName}`);
  await download(asset, archive);

  const extracted = path.join(os.tmpdir(), `antislop-${version}-${Date.now()}`);
  extract(archive, extracted);

  const binaryName = isWindows ? "antislop.exe" : "antislop";
  const source = path.join(extracted, binaryName);
  if (!fs.existsSync(source)) fail(`Extracted antislop archive did not contain ${binaryName}.`);

  // The npm wrapper looks in bin/bin; keep bin/ too so either layout works.
  for (const target of [
    path.join(packageDir, "bin", binaryName),
    path.join(packageDir, "bin", "bin", binaryName),
  ]) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
    if (!isWindows) fs.chmodSync(target, 0o755);
  }

  console.log(`✓ antislop ${version} ready`);
}

async function installUnslop() {
  const assetName = unslopAsset();
  const asset = await fetchReleaseAsset("jere-mie/unslop", "v0.1.0", assetName);

  const staged = path.join(os.tmpdir(), `unslop-${Date.now()}-${assetName}`);
  await download(asset, staged);

  const target = path.join(toolsDir, isWindows ? "unslop.exe" : "unslop");
  fs.mkdirSync(toolsDir, { recursive: true });
  fs.copyFileSync(staged, target);
  if (!isWindows) fs.chmodSync(target, 0o755);

  console.log("✓ unslop 0.1.0 ready");
}

await installAntislop();
await installUnslop();
