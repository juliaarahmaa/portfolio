import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const page = readFileSync("out/index.html", "utf8");

test("the export has no public project pages or links to retired routes", () => {
  const sitemap = readFileSync("out/sitemap.xml", "utf8");
  assert.equal(existsSync("out/karya"), false);
  assert.doesNotMatch(page, /\/karya\//);
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  assert.deepEqual(urls, ["/"]);
});

test("search and share previews reference the exported clover icons and desk", () => {
  for (const path of ["favicon.ico", "clover-96.png", "apple-icon.png"]) {
    assert.ok(page.includes('href="/' + path));
    assert.ok(existsSync("out/" + path));
  }
  const image = readFileSync("out/portfolio-julia.png");
  assert.equal(image.readUInt32BE(16), 1200);
  assert.equal(image.readUInt32BE(20), 630);
  const social = page.match(/<meta property="og:image" content="([^"]+)"/);
  assert.ok(social);
  assert.ok(readFileSync("out" + new URL(social[1]).pathname).equals(image));
  assert.match(page, /"primaryImageOfPage":\{[^}]*\/portfolio-julia\.png/);
});
