import { readFile } from "node:fs/promises";
import path from "node:path";
import { site } from "@/lib/site";

export const alt = site.name + " — " + site.role;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

export default async function Image() {
  const data = await readFile(path.join(process.cwd(), "public", "portfolio-julia.png"));
  return new Response(new Uint8Array(data), { headers: { "Content-Type": contentType } });
}
