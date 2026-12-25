export type ModelFormat = "obj" | "gltf";

/** Extensions of other 3D formats. They are reported instead of being parsed as OBJ. */
const UNSUPPORTED_EXTENSIONS: ReadonlySet<string> = new Set([
  "fbx", "stl", "ply", "dae", "usdz", "usd", "usda", "usdc", "3ds", "3mf", "blend",
  "step", "stp", "iges", "igs", "x3d", "wrl", "vrml", "off", "abc", "splat", "spz", "ksplat",
]);

/** The lowercase extension of the URL path, ignoring the query and the fragment. */
export function modelExtension(url: string, baseURI?: string): string {
  let path: string;
  try {
    const resolved = new URL(url, baseURI);
    // A data: or blob: URL has no file name.
    if (resolved.protocol === "data:" || resolved.protocol === "blob:") return "";
    path = resolved.pathname;
  } catch {
    path = url.replace(/[?#].*$/s, "");
  }
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  if (dot < 0) return "";
  try {
    return decodeURIComponent(name.slice(dot + 1)).toLowerCase();
  } catch {
    return name.slice(dot + 1).toLowerCase();
  }
}

/**
 * Decide the format from the file name alone. `undefined` means the name does not say, so
 * the caller reads the Content-Type or the first bytes. Other 3D formats throw.
 */
export function modelFormatFromUrl(url: string, baseURI?: string): ModelFormat | undefined {
  const extension = modelExtension(url, baseURI);
  if (extension === "glb" || extension === "gltf") return "gltf";
  if (extension === "obj") return "obj";
  if (UNSUPPORTED_EXTENSIONS.has(extension)) {
    throw new Error(`Unsupported 3D model format: .${extension} (supported: .glb, .gltf, .obj)`);
  }
  return undefined;
}

/** For a name without a usable extension: glTF by Content-Type or content, otherwise OBJ. */
export function sniffModelFormat(bytes: ArrayBuffer, contentType: string): ModelFormat {
  if (/gltf/i.test(contentType)) return "gltf";
  const head = new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 64));
  if (head[0] === 0x67 && head[1] === 0x6c && head[2] === 0x54 && head[3] === 0x46) return "gltf"; // "glTF"
  let index = head[0] === 0xef && head[1] === 0xbb && head[2] === 0xbf ? 3 : 0;
  while (index < head.length && (head[index] === 0x20 || head[index] === 0x09 || head[index] === 0x0a || head[index] === 0x0d)) index++;
  return head[index] === 0x7b ? "gltf" : "obj"; // "{": a .gltf document is JSON, an OBJ never starts with it.
}
