import { writeFileSync } from "node:fs";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { createDefaultContainer, write } from "ktx-parse";

await MeshoptEncoder.ready;

// Back-project the two camera compositions. Depth is in metres relative to the eye.
// Attribute channels are position, baked UV, material tile, and wind response.
function build(tall) {
  const [w, h] = tall ? [941, 1672] : [1672, 941];
  const data = [];
  const push = (x, y, z, material, wind = 0) =>
    data.push((x / w - 0.5) * z, (0.5 - y / h) * z, -z, x / w, y / h, material, wind);
  const quad = (a, b, c, d) => [a, d, b, b, d, c].forEach((v) => push(...v));
  function solid(z, back, mat, ...xy) {
    const front = xy.map(([x, y]) => [x, y, z, mat]);
    front.forEach((a, i) => {
      const b = front[(i + 1) % front.length];
      if (i && i < front.length - 1) [front[0], b, a].forEach((v) => push(...v));
      quad(a, b, [b[0], b[1], back, mat], [a[0], a[1], back, mat]);
    });
  }
  const edge = tall ? 1076 : 661;
  quad([0, 0, 2, 0], [w, 0, 2, 0], [w, edge, 2, 0], [0, edge, 2, 0]);
  quad([0, edge, 2, 1], [w, edge, 2, 1], [w, h, 0.66, 1], [0, h, 0.66, 1]);
  // Books, shelf, pinboard, cap, trophy, monitor & pedestal, phone, lamp, pencils and desk objects.
  const shapes = tall
    ? [
        [1.82, 1, 331, 62, 521, 62, 521, 184, 331, 184],
        [1.78, 1, 296, 177, 870, 177, 870, 222, 296, 222],
        [1.93, 2, 417, 250, 822, 250, 822, 527, 417, 527],
        [1.74, 2, 522, 136, 617, 85, 730, 132, 678, 180, 557, 180],
        [1.72, 3, 719, 75, 789, 75, 785, 180, 730, 180],
        [1.27, 3, 93, 561, 846, 561, 846, 1013, 93, 1013],
        [1.34, 3, 345, 1000, 582, 1000, 602, 1137, 333, 1137],
        [1.14, 3, 691, 1085, 753, 1032, 867, 1032, 927, 1062, 920, 1197, 718, 1192],
        [1.08, 3, 0, 969, 44, 916, 194, 908, 211, 980, 0, 1004],
        [1.1, 0, 101, 1016, 221, 1016, 206, 1176, 125, 1176],
        [0.91, 3, 238, 1167, 641, 1167, 674, 1240, 216, 1240],
        [0.8, 2, 266, 1456, 316, 1271, 540, 1271, 553, 1456],
        [0.8, 0, 575, 1270, 851, 1268, 941, 1354, 941, 1484, 650, 1496],
      ]
    : [
        [1.8, 1, 843, 0, 1070, 0, 1070, 116, 843, 116],
        [1.76, 1, 806, 116, 1476, 116, 1476, 160, 806, 160],
        [1.93, 2, 1184, 194, 1547, 194, 1547, 492, 1184, 492],
        [1.73, 2, 1074, 69, 1188, 19, 1312, 68, 1260, 113, 1125, 113],
        [1.71, 3, 1316, 13, 1394, 13, 1381, 113, 1322, 113],
        [1.28, 3, 493, 206, 1168, 206, 1168, 621, 493, 621],
        [1.32, 3, 797, 619, 864, 619, 936, 717, 729, 717],
        [1.33, 3, 1179, 660, 1217, 542, 1399, 542, 1416, 686, 1203, 686],
        [1.26, 3, 283, 439, 331, 380, 464, 380, 491, 450, 309, 467],
        [1.27, 0, 387, 511, 489, 510, 489, 679, 398, 674],
        [0.98, 3, 602, 747, 1068, 747, 1097, 821, 581, 821],
        [0.89, 2, 258, 852, 362, 711, 548, 711, 517, 877, 266, 877],
        [0.86, 0, 1227, 722, 1508, 706, 1672, 766, 1672, 892, 1380, 897],
      ];
  for (const [z, mat, ...coords] of shapes)
    solid(
      z,
      z + 0.064,
      mat,
      ...Array.from({ length: coords.length / 2 }, (_, i) => coords.slice(i * 2, i * 2 + 2)),
    );

  // Pleated cloth, anchored at its top edge. The breeze changes the fold depth.
  const cloth = (u, v) => [
    u * (tall ? 107 : 153) * (1 - v * 0.72),
    v * (tall ? 680 : 508),
    1.4 + 0.025 * Math.sin(u * 16),
    2,
    u * v,
  ];
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 16; j++) {
      const x = i / 12,
        y = j / 16;
      quad(cloth(x, y), cloth(x + 1 / 12, y), cloth(x + 1 / 12, y + 1 / 16), cloth(x, y + 1 / 16));
    }
  // Pothos leaves rotate around the petioles, with a shallow ridge down each midrib.
  for (const [cx, cy, length, r] of tall
    ? [
        [180, 170, 73, 28],
        [300, 305, 70, 27],
        [313, 395, 60, 23],
      ]
    : [
        [253, 55, 72, 31],
        [600, 122, 80, 30],
        [450, 218, 79, 30],
        [448, 309, 50, 20],
      ]) {
    const leaf = (u, v) => [
      cx + r * u * Math.pow(Math.sin(Math.PI * v), 0.68),
      cy + v * length,
      1.39 + 0.018 * Math.abs(u) - 0.03 * v,
      2,
      -v,
    ];
    for (let j = 0; j < 12; j++)
      for (const u of [-1, 0]) {
        const v = j / 12;
        quad(leaf(u, v), leaf(u + 1, v), leaf(u + 1, v + 1 / 12), leaf(u, v + 1 / 12));
      }
  }
  const buf = new Float32Array(data),
    count = data.length / 7;
  const packed = MeshoptEncoder.encodeGltfBuffer(
    new Uint8Array(buf.buffer),
    count,
    28,
    "ATTRIBUTES",
    0,
  );
  const name = "EXT_meshopt_compression";
  const axis = (i) => buf.filter((_, n) => n % 7 === i);
  const json = {
    asset: { version: "2.0", generator: "Julia room" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1, _SURFACE: 2 } }] }],
    accessors: ["VEC3", "VEC2", "VEC2"].map((type, i) => ({
      bufferView: 0,
      type,
      componentType: 5126,
      byteOffset: [0, 12, 20][i],
      count,
      ...(i
        ? {}
        : {
            min: [0, 1, 2].map((k) => Math.min(...axis(k))),
            max: [0, 1, 2].map((k) => Math.max(...axis(k))),
          }),
    })),
    extensionsUsed: [name],
    extensionsRequired: [name],
    buffers: [
      { byteLength: packed.length },
      { byteLength: buf.byteLength, extensions: { [name]: { fallback: true } } },
    ],
    bufferViews: [
      {
        buffer: 1,
        byteLength: buf.byteLength,
        byteStride: 28,
        target: 34962,
        extensions: {
          [name]: {
            buffer: 0,
            byteOffset: 0,
            byteLength: packed.length,
            byteStride: 28,
            count,
            mode: "ATTRIBUTES",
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
    chunk("BIN\0", packed),
  ]);
  glb.write("glTF");
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(glb.length, 8);
  writeFileSync("public/" + (tall ? "portrait" : "landscape") + ".glb", glb);
}
build(true);
build(false);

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
