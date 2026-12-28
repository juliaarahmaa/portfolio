import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { createDefaultContainer, write } from "ktx-parse";

const require = createRequire(import.meta.url);
const sharp = require(require.resolve("sharp", { paths: [require.resolve("next")] }));
await MeshoptEncoder.ready;

// The render script raycasts the Blender scene from each camera. A regular
// mesh keeps the projected UVs continuous across silhouettes and the folds.
async function build(tall) {
  const input = tall ? "tools/atelier-portrait" : "tools/atelier";
  const output = tall ? "public/atelier-portrait" : "public/atelier";
  const poster = sharp(input + ".png");
  await poster.webp({ quality: 85, effort: 6 }).toFile(output + ".webp");
  if (tall)
    await poster.resize(780).avif({ quality: 57, effort: 6 }).toFile("public/atelier-phone.avif");
  const { cols, rows, vertices } = JSON.parse(readFileSync(input + ".json", "utf8"));
  const data = [];
  const faces = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const a = j * (cols + 1) + i,
        b = a + cols + 1;
      const [depth, tile, breeze] = vertices[a],
        z = depth / 160;
      const round = (n) => Math.round(n * 32768) / 32768;
      data.push(round((i / cols - 0.5) * z), round((0.5 - j / rows) * z), -z, tile, breeze / 64);
      if (i < cols && j < rows) faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const buf = new Float32Array(data),
    count = vertices.length;
  const triangles = new Uint16Array(faces);
  const packed = MeshoptEncoder.encodeGltfBuffer(
    new Uint8Array(buf.buffer),
    count,
    20,
    "ATTRIBUTES",
    0,
  );
  const topology = MeshoptEncoder.encodeGltfBuffer(
    new Uint8Array(triangles.buffer),
    faces.length,
    2,
    "TRIANGLES",
    0,
  );
  const name = "EXT_meshopt_compression";
  const axis = (i) => buf.filter((_, n) => n % 5 === i);
  const json = {
    asset: { version: "2.0", generator: "Julia studio" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, _SURFACE: 1 }, indices: 2 }] }],
    accessors: [
      {
        bufferView: 0,
        type: "VEC3",
        componentType: 5126,
        count,
        min: [0, 1, 2].map((k) => Math.min(...axis(k))),
        max: [0, 1, 2].map((k) => Math.max(...axis(k))),
      },
      { bufferView: 0, type: "VEC2", componentType: 5126, count, byteOffset: 12 },
      { bufferView: 1, type: "SCALAR", componentType: 5123, count: faces.length },
    ],
    extensionsUsed: [name],
    extensionsRequired: [name],
    buffers: [
      { byteLength: packed.length + topology.length },
      {
        byteLength: buf.byteLength + triangles.byteLength,
        extensions: { [name]: { fallback: true } },
      },
    ],
    bufferViews: [
      {
        buffer: 1,
        byteLength: buf.byteLength,
        byteStride: 20,
        target: 34962,
        extensions: {
          [name]: {
            buffer: 0,
            byteLength: packed.length,
            byteStride: 20,
            count,
            mode: "ATTRIBUTES",
          },
        },
      },
      {
        buffer: 1,
        byteOffset: buf.byteLength,
        byteLength: triangles.byteLength,
        target: 34963,
        extensions: {
          [name]: {
            buffer: 0,
            byteOffset: packed.length,
            byteLength: topology.length,
            byteStride: 2,
            count: faces.length,
            mode: "TRIANGLES",
          },
        },
      },
    ],
  };
  const chunk = (id, bytes, pad = 0) => {
    const out = Buffer.alloc(8 + Math.ceil(bytes.length / 4) * 4, pad);
    out.writeUInt32LE(out.length - 8);
    out.write(id, 4);
    out.set(bytes, 8);
    return out;
  };
  const glb = Buffer.concat([
    Buffer.alloc(12),
    chunk("JSON", Buffer.from(JSON.stringify(json)), 32),
    chunk("BIN\0", Buffer.concat([packed, topology])),
  ]);
  glb.write("glTF");
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(glb.length, 8);
  writeFileSync("public/" + (tall ? "portrait" : "landscape") + ".glb", glb);
}
await build(true);
await build(false);

// Linear RGBA8. RG tangent-space normal, B roughness, A metallic.
// From left to right, plaster, wood, cloth, and brushed metal.
const pixels = new Uint8Array(128 * 32 * 4);
for (let y = 0; y < 32; y++)
  for (let x = 0; x < 128; x++) {
    const tile = x >> 5,
      noise = Math.sin(x * 73 + y * 41) * Math.cos(y * 67 - x * 17);
    const grain = [
      noise,
      Math.sin(y * 3 + Math.sin(x / 10)) * 0.7 + noise * 0.3,
      Math.cos(x * 2) * Math.sin(y * 2),
      noise * 0.2,
    ][tile];
    pixels.set(
      [
        128 + grain * 12,
        128 + noise * 8,
        [202, 127, 213, 58][tile] + grain * 15,
        tile === 3 ? 210 : 0,
      ],
      (y * 128 + x) * 4,
    );
  }
const texture = createDefaultContainer();
Object.assign(texture, {
  vkFormat: 37,
  pixelWidth: 128,
  pixelHeight: 32,
  levelCount: 1,
  levels: [{ levelData: pixels, uncompressedByteLength: pixels.length }],
});
Object.assign(texture.dataFormatDescriptor[0], {
  colorModel: 1,
  transferFunction: 1,
  bytesPlane: [4, 0, 0, 0, 0, 0, 0, 0],
  samples: [0, 1, 2, 15].map((channelType, i) => ({
    bitOffset: i * 8,
    bitLength: 7,
    channelType,
    samplePosition: [0, 0, 0, 0],
    sampleLower: 0,
    sampleUpper: 255,
  })),
});
writeFileSync("public/surfaces.ktx2", write(texture));
