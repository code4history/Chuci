// Loaded on demand (dynamic import) so pages without glTF models do not pay for GLTFLoader.
import {
  Group, LoaderUtils, LoadingManager, Material, Mesh, NeutralToneMapping, PMREMGenerator,
  type Texture, type WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface GltfJson {
  asset?: { version?: string };
  extensionsUsed?: string[];
  extensionsRequired?: string[];
  buffers?: Array<{ uri?: string }>;
  images?: Array<{ uri?: string; mimeType?: string }>;
}

const GLB_MAGIC = 0x46546c67; // "glTF"
const GLB_JSON_CHUNK = 0x4e4f534a; // "JSON"

/** Read the JSON document of a .gltf or .glb file, rejecting broken files with a readable error. */
export function readGltfJson(bytes: ArrayBuffer): GltfJson {
  let text: string;
  if (bytes.byteLength >= 4 && new DataView(bytes).getUint32(0, true) === GLB_MAGIC) {
    if (bytes.byteLength < 20) throw new Error("Invalid GLB file: the header is truncated");
    const view = new DataView(bytes);
    const version = view.getUint32(4, true);
    if (version !== 2) throw new Error(`Unsupported GLB version: ${version} (only version 2 is supported)`);
    if (view.getUint32(8, true) > bytes.byteLength) throw new Error("Invalid GLB file: the file is truncated");
    const length = view.getUint32(12, true);
    if (view.getUint32(16, true) !== GLB_JSON_CHUNK || 20 + length > bytes.byteLength) {
      throw new Error("Invalid GLB file: the JSON chunk is missing or truncated");
    }
    text = new TextDecoder().decode(new Uint8Array(bytes, 20, length));
  } else {
    text = new TextDecoder().decode(bytes);
  }
  let json: GltfJson;
  try {
    json = JSON.parse(text) as GltfJson;
  } catch {
    throw new Error("Invalid glTF file: it is neither a GLB nor a glTF JSON document");
  }
  const version = json?.asset?.version;
  if (typeof version !== "string" || !version.startsWith("2")) {
    throw new Error(`Unsupported glTF version: ${String(version)} (only glTF 2.0 is supported)`);
  }
  return json;
}

function rejectUnsupportedCompression(json: GltfJson): void {
  const used = json.extensionsUsed ?? [];
  if (used.includes("KHR_draco_mesh_compression")) {
    throw new Error("Unsupported glTF compression: Draco (KHR_draco_mesh_compression). Re-export the model without Draco, or with Meshopt");
  }
  if ((json.extensionsRequired ?? []).includes("KHR_texture_basisu")) {
    throw new Error("Unsupported glTF compression: KTX2 / Basis Universal textures (KHR_texture_basisu). Re-export the model with PNG or JPEG textures");
  }
}

const IMAGE_TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};

export interface LoadedGltf {
  /** The model wrapped in an identity group. */
  object: Group;
  /** Every material of the model, to release them even when a texture is hidden. */
  materials: Set<Material>;
}

export interface LoadGltfOptions {
  bytes: ArrayBuffer;
  /** The absolute URL of the model; relative references resolve against its directory. */
  url: string;
  signal: AbortSignal;
  /** Read an external file (.bin, image) as bytes. It rejects with a readable error. */
  readBinary(url: string): Promise<ArrayBuffer>;
}

/** The directory of the model, with a trailing slash, or "" for a data: or blob: URL. */
function directoryOf(url: string): string {
  const resolved = new URL(url);
  return resolved.protocol === "data:" || resolved.protocol === "blob:" ? "" : new URL(".", resolved).href;
}

export async function loadGltf({ bytes, url, signal, readBinary }: LoadGltfOptions): Promise<LoadedGltf> {
  const json = readGltfJson(bytes);
  rejectUnsupportedCompression(json);
  const path = directoryOf(url);

  // Fetch every external file ourselves: the one reader applies the abort signal and the size
  // limit, and the loader only ever sees blob: URLs, so no request happens behind our back.
  const external = new Map<string, string | undefined>();
  const entries: Array<{ uri?: string; mimeType?: string }> = [...(json.buffers ?? []), ...(json.images ?? [])];
  for (const entry of entries) {
    if (!entry.uri || /^data:/i.test(entry.uri)) continue;
    const key = LoaderUtils.resolveURL(entry.uri, path);
    if (!/^blob:|^data:/i.test(key)) external.set(key, entry.mimeType);
  }
  const objectUrls = new Map<string, string>();
  try {
    await Promise.all([...external].map(async ([key, mimeType]) => {
      const extension = key.replace(/[?#].*$/s, "").split(".").pop()?.toLowerCase() ?? "";
      const data = await readBinary(new URL(key, url).href);
      objectUrls.set(key, URL.createObjectURL(new Blob([data], {
        type: mimeType ?? IMAGE_TYPES[extension] ?? "application/octet-stream",
      })));
    }));
    signal.throwIfAborted();

    const loader = new GLTFLoader(new LoadingManager().setURLModifier((requested) => objectUrls.get(requested) ?? requested));
    if ((json.extensionsUsed ?? []).includes("EXT_meshopt_compression")) {
      // Bundled with three (a small WebAssembly module inlined as base64): no network request.
      const { MeshoptDecoder } = await import("three/examples/jsm/libs/meshopt_decoder.module.js");
      await MeshoptDecoder.ready;
      loader.setMeshoptDecoder(MeshoptDecoder);
    }
    signal.throwIfAborted();

    const gltf = await loader.parseAsync(bytes, path);
    const object = new Group().add(gltf.scene);
    const materials = new Set<Material>();
    object.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) materials.add(material);
    });
    return { object, materials };
  } finally {
    for (const objectUrl of objectUrls.values()) URL.revokeObjectURL(objectUrl);
  }
}

export interface GltfEnvironment {
  texture: Texture;
  dispose(): void;
}

/**
 * Image-based lighting for PBR materials, generated from a small procedural room (no HDR file is
 * fetched), and tone mapping that keeps base colors faithful.
 */
export function createEnvironment(renderer: WebGLRenderer): GltfEnvironment {
  const room = new RoomEnvironment();
  const generator = new PMREMGenerator(renderer);
  try {
    const target = generator.fromScene(room, 0.04, 0.1, 100, { size: 64 });
    renderer.toneMapping = NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    return { texture: target.texture, dispose: () => target.dispose() };
  } finally {
    generator.dispose();
    // RoomEnvironment.dispose frees geometries and materials but not the instancing buffers.
    room.traverse((node) => (node as { isInstancedMesh?: boolean; dispose?: () => void }).isInstancedMesh
      && (node as { dispose: () => void }).dispose());
    room.dispose();
  }
}
