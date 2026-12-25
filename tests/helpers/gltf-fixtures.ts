// Small glTF / GLB files built in code, so the tests ship no third-party models.
import { deflateSync } from "node:zlib";

export type Color4 = [number, number, number, number];

export interface ModelOptions {
  /** glb: one file. gltf-external: .gltf + .bin (+ .png). gltf-embedded: one .gltf with data: URIs. */
  layout: "glb" | "gltf-external" | "gltf-embedded";
  /** Base color factor in linear space. */
  color?: Color4;
  /** KHR_materials_unlit: the output is the base color (and texture) with no lighting. */
  unlit?: boolean;
  metallic?: number;
  roughness?: number;
  /** A PNG file used as the base color texture. */
  texture?: Uint8Array;
  /** Add a one-clip animation that turns the cube. */
  animated?: boolean;
  /** Extra top-level fields (for example extensionsUsed) merged into the document. */
  extra?: Record<string, unknown>;
  binName?: string;
  imageName?: string;
}

export interface BuiltModel {
  /** The bytes of the .glb or .gltf file. */
  main: Uint8Array;
  /** Files the main file refers to by relative path. */
  files: Record<string, Uint8Array>;
  json: Record<string, unknown>;
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  out.set(new TextEncoder().encode(type), 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** An RGBA PNG; `pixels` is width * height * 4 bytes. */
export function makePng(width: number, height: number, pixels: Uint8Array): Uint8Array {
  const raw = new Uint8Array((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) raw.set(pixels.subarray(y * width * 4, (y + 1) * width * 4), y * (width * 4 + 1) + 1);
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header.set([8, 6, 0, 0, 0], 8);
  const parts = [
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", new Uint8Array()),
  ];
  return concat(parts);
}

/** A 2 x 2 texture: red, green / blue, yellow. */
export const quadrantColors = [
  [255, 0, 0], [0, 255, 0],
  [0, 0, 255], [255, 255, 0],
] as const;

export function quadrantPng(): Uint8Array {
  return makePng(2, 2, Uint8Array.from(quadrantColors.flatMap(([r, g, b]) => [r, g, b, 255])));
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function pad4(bytes: Uint8Array, fill = 0): Uint8Array {
  const length = Math.ceil(bytes.length / 4) * 4;
  if (length === bytes.length) return bytes;
  const out = new Uint8Array(length).fill(fill);
  out.set(bytes);
  return out;
}

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

/** A cube of edge 2 centered at the origin, with normals and a full 0..1 UV square per face. */
export function cubeGeometry() {
  const faces = [
    { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
    { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
    { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
    { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
    { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
    { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  ];
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  faces.forEach(({ n, u, v }, face) => {
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      positions.push(...n.map((value, axis) => value + s * u[axis] + t * v[axis]));
      normals.push(...n);
      uvs.push((s + 1) / 2, 1 - (t + 1) / 2);
    }
    const base = face * 4;
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  });
  return { positions, normals, uvs, indices };
}

export function buildModel(options: ModelOptions): BuiltModel {
  const { positions, normals, uvs, indices } = cubeGeometry();
  const binName = options.binName ?? "cube.bin";
  const imageName = options.imageName ?? "tex.png";
  const animated = options.animated ?? false;

  const views: Uint8Array[] = [];
  const bufferViews: Array<Record<string, unknown>> = [];
  const addView = (data: Uint8Array, target?: number) => {
    const offset = views.reduce((sum, view) => sum + view.length, 0);
    const padded = pad4(data);
    views.push(padded);
    bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length, ...(target ? { target } : {}) });
    return bufferViews.length - 1;
  };
  const floats = (values: number[]) => new Uint8Array(new Float32Array(values).buffer);
  const accessors: Array<Record<string, unknown>> = [];
  const accessor = (view: number, componentType: number, count: number, type: string, extra = {}) => {
    accessors.push({ bufferView: view, componentType, count, type, ...extra });
    return accessors.length - 1;
  };
  const xs = positions.filter((_, i) => i % 3 === 0);
  const ys = positions.filter((_, i) => i % 3 === 1);
  const zs = positions.filter((_, i) => i % 3 === 2);
  const position = accessor(addView(floats(positions), 34962), 5126, positions.length / 3, "VEC3", {
    min: [Math.min(...xs), Math.min(...ys), Math.min(...zs)],
    max: [Math.max(...xs), Math.max(...ys), Math.max(...zs)],
  });
  const normal = accessor(addView(floats(normals), 34962), 5126, normals.length / 3, "VEC3");
  const texcoord = accessor(addView(floats(uvs), 34962), 5126, uvs.length / 2, "VEC2");
  const index = accessor(addView(new Uint8Array(new Uint16Array(indices).buffer), 34963), 5123, indices.length, "SCALAR");

  const json: Record<string, unknown> = {
    asset: { version: "2.0", generator: "chuci-tests" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0, name: "cube" }],
    meshes: [{ primitives: [{ attributes: { POSITION: position, NORMAL: normal, TEXCOORD_0: texcoord }, indices: index, material: 0 }] }],
  };

  const material: Record<string, unknown> = {
    pbrMetallicRoughness: {
      baseColorFactor: options.color ?? [0.8, 0.8, 0.8, 1],
      metallicFactor: options.metallic ?? 0,
      roughnessFactor: options.roughness ?? 0.6,
    },
  };
  const extensionsUsed: string[] = [];
  if (options.unlit) {
    material.extensions = { KHR_materials_unlit: {} };
    extensionsUsed.push("KHR_materials_unlit");
  }
  json.materials = [material];

  const files: Record<string, Uint8Array> = {};
  if (options.texture) {
    (material.pbrMetallicRoughness as Record<string, unknown>).baseColorTexture = { index: 0 };
    json.textures = [{ source: 0, sampler: 0 }];
    json.samplers = [{ magFilter: 9728, minFilter: 9728 }];
    if (options.layout === "glb") {
      json.images = [{ bufferView: addView(options.texture), mimeType: "image/png" }];
    } else if (options.layout === "gltf-embedded") {
      json.images = [{ uri: `data:image/png;base64,${toBase64(options.texture)}` }];
    } else {
      json.images = [{ uri: imageName }];
      files[imageName] = options.texture;
    }
  }

  if (animated) {
    const times = accessor(addView(floats([0, 1])), 5126, 2, "SCALAR", { min: [0], max: [1] });
    const turn = Math.SQRT1_2;
    const rotations = accessor(addView(floats([0, 0, 0, 1, 0, turn, 0, turn])), 5126, 2, "VEC4");
    json.animations = [{
      samplers: [{ input: times, output: rotations, interpolation: "LINEAR" }],
      channels: [{ sampler: 0, target: { node: 0, path: "rotation" } }],
    }];
  }

  const bin = concat(views);
  json.accessors = accessors;
  json.bufferViews = bufferViews;
  if (extensionsUsed.length) json.extensionsUsed = extensionsUsed;
  Object.assign(json, options.extra);

  if (options.layout === "glb") {
    json.buffers = [{ byteLength: bin.length }];
    return { main: toGlb(json, bin), files, json };
  }
  if (options.layout === "gltf-embedded") {
    json.buffers = [{ byteLength: bin.length, uri: `data:application/octet-stream;base64,${toBase64(bin)}` }];
  } else {
    json.buffers = [{ byteLength: bin.length, uri: binName }];
    files[binName] = bin;
  }
  return { main: new TextEncoder().encode(JSON.stringify(json)), files, json };
}

export function toGlb(json: Record<string, unknown>, bin?: Uint8Array): Uint8Array {
  const jsonBytes = pad4(new TextEncoder().encode(JSON.stringify(json)), 0x20);
  const binBytes = bin ? pad4(bin) : new Uint8Array();
  const total = 12 + 8 + jsonBytes.length + (bin ? 8 + binBytes.length : 0);
  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0x46546c67, true);
  view.setUint32(4, 2, true);
  view.setUint32(8, total, true);
  view.setUint32(12, jsonBytes.length, true);
  view.setUint32(16, 0x4e4f534a, true);
  out.set(jsonBytes, 20);
  if (bin) {
    const at = 20 + jsonBytes.length;
    view.setUint32(at, binBytes.length, true);
    view.setUint32(at + 4, 0x004e4942, true);
    out.set(binBytes, at + 8);
  }
  return out;
}
