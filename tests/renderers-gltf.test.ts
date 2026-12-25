import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  Box3, BufferGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, Vector3,
  type Scene, type WebGLRenderer, type WebGLRenderTarget,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { MediaItem } from "../src/core/media-item";
import { ModelRenderer, prepareModelScene } from "../src/components/viewer/renderers/model-renderer";
import { modelFormatFromUrl, sniffModelFormat } from "../src/components/viewer/renderers/model-format";
import { readGltfJson } from "../src/components/viewer/renderers/gltf-model";
import { ThreeStage } from "../src/components/viewer/renderers/three-stage";
import { buildModel, quadrantPng, toGlb } from "./helpers/gltf-fixtures";
import { meshoptCubeGlb } from "./helpers/meshopt-cube";

const { render } = vi.hoisted(() => ({ render: vi.fn<(scene: Scene) => void>() }));
vi.mock("three", async (importOriginal) => ({
  ...await importOriginal<typeof import("three")>(),
  WebGLRenderer: class {
    readonly domElement: HTMLCanvasElement;
    readonly render = render;
    readonly setPixelRatio = vi.fn();
    readonly setSize = vi.fn();
    readonly dispose = vi.fn();
    readonly forceContextLoss = vi.fn();
    toneMapping = 0;
    toneMappingExposure = 1;

    constructor({ canvas }: { canvas: HTMLCanvasElement }) {
      this.domElement = canvas;
    }
  },
}));

const item: MediaItem = {
  type: "3dmodel", url: "https://example.test/models/cube.glb", caption: "", thumbnailUrl: "",
  fitToContainer: false, debugMode: false,
};

const environmentTarget = { texture: { isTexture: true, dispose: vi.fn() }, dispose: vi.fn() };
const stages: ThreeStage[] = [];
const renderers: ModelRenderer[] = [];
/** Every request that is not for an object URL made by the loader itself. */
let network: string[];
let objectUrls: Map<string, Blob>;
// jsdom's Blob is not a Node Blob, so read it back by hand; data: URLs are not network.
const realFetch = globalThis.fetch;
const readBlob = (blob: Blob) => new Promise<ArrayBuffer>((resolve) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result as ArrayBuffer);
  reader.readAsArrayBuffer(blob);
});

beforeEach(() => {
  network = [];
  objectUrls = new Map();
  environmentTarget.dispose.mockClear();
  vi.spyOn(PMREMGenerator.prototype, "fromScene").mockReturnValue(environmentTarget as unknown as WebGLRenderTarget);
  vi.spyOn(PMREMGenerator.prototype, "dispose").mockImplementation(() => {});
  let counter = 0;
  vi.stubGlobal("URL", Object.assign(URL, {
    createObjectURL: (blob: Blob) => {
      const url = `blob:https://example.test/${counter++}`;
      objectUrls.set(url, blob);
      return url;
    },
    revokeObjectURL: vi.fn(),
  }));
});

afterEach(() => {
  for (const stage of stages.splice(0)) stage.dispose();
  for (const renderer of renderers.splice(0)) renderer.unmount();
  render.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function setup(width = 800, height = 600) {
  const host = document.createElement("div");
  host.getBoundingClientRect = () => new DOMRect(0, 0, width, height);
  document.body.append(host);
  const renderer = {
    dispose: vi.fn(), forceContextLoss: vi.fn(), render: vi.fn(), setPixelRatio: vi.fn(), setSize: vi.fn(),
    domElement: document.createElement("canvas"), toneMapping: 0, toneMappingExposure: 1,
  };
  const stage = new ThreeStage(host, (canvas) => {
    renderer.domElement = canvas;
    return renderer as unknown as WebGLRenderer;
  });
  stages.push(stage);
  return { stage, host, renderer };
}

/** Serve files by URL. Anything else is a 404. Loader reads of object URLs are not "network". */
function serve(files: Record<string, Uint8Array | string>, headers: Record<string, string> = {}) {
  vi.stubGlobal("fetch", vi.fn(async (input: string | Request) => {
    const url = typeof input === "string" ? input : input.url;
    const blob = objectUrls.get(url);
    if (blob) return new Response(await readBlob(blob));
    if (url.startsWith("data:")) return realFetch(url);
    network.push(url);
    const body = files[url];
    return body === undefined ? new Response(null, { status: 404 }) : new Response(body as BodyInit, { headers });
  }));
}

function meshes(stage: ThreeStage) {
  const found: Mesh[] = [];
  stage.scene.traverse((node) => { if (node instanceof Mesh) found.push(node); });
  return found;
}

test.each([
  ["https://x.test/a/model.glb", "gltf"],
  ["https://x.test/a/MODEL.GLTF", "gltf"],
  ["https://x.test/a/model.glb?X-Amz-Signature=abc.def&x=1.obj", "gltf"],
  ["https://x.test/a/model.glb#part.obj", "gltf"],
  ["https://x.test/a/%E7%9F%B3.glb", "gltf"],
  ["https://x.test/a/model.obj?download=1.glb", "obj"],
  ["/relative/model.obj", "obj"],
  ["https://x.test/api/model/123", undefined],
  ["https://x.test/api/v1.2/model", undefined],
  ["https://x.test/download?file=cube.glb", undefined],
  ["data:model/gltf-binary;base64,Z2xURg==", undefined],
  ["blob:https://x.test/1234", undefined],
] as const)("format of %s is %s", (url, expected) => {
  expect(modelFormatFromUrl(url, "https://page.test/")).toBe(expected);
});

test.each(["fbx", "stl", "ply", "usdz"])("a .%s model is rejected with a readable error", (extension) => {
  expect(() => modelFormatFromUrl(`https://x.test/model.${extension}`)).toThrow(`.${extension}`);
});

test("sniffing prefers the Content-Type, then the glTF magic, then JSON, then OBJ", () => {
  const bytes = (text: string) => new TextEncoder().encode(text).buffer as ArrayBuffer;
  expect(sniffModelFormat(bytes("v 0 0 0"), "model/gltf-binary")).toBe("gltf");
  expect(sniffModelFormat(bytes("v 0 0 0"), "model/gltf+json")).toBe("gltf");
  expect(sniffModelFormat(bytes("glTF\u0002"), "application/octet-stream")).toBe("gltf");
  expect(sniffModelFormat(bytes('  \n{"asset":{}}'), "text/plain")).toBe("gltf");
  expect(sniffModelFormat(bytes("\ufeff{\"asset\":{}}"), "")).toBe("gltf");
  expect(sniffModelFormat(bytes("# comment\nv 0 0 0"), "text/plain")).toBe("obj");
  expect(sniffModelFormat(new ArrayBuffer(0), "")).toBe("obj");
});

test("readGltfJson explains each way a file can be broken", () => {
  const glb = buildModel({ layout: "glb" }).main;
  expect(readGltfJson(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) as ArrayBuffer).asset?.version).toBe("2.0");
  const bytes = (data: Uint8Array) => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
  expect(() => readGltfJson(bytes(glb.subarray(0, 10)))).toThrow("truncated");
  expect(() => readGltfJson(bytes(glb.subarray(0, glb.length - 40)))).toThrow("truncated");
  expect(() => readGltfJson(new TextEncoder().encode("<html>Not found</html>").buffer as ArrayBuffer)).toThrow("Invalid glTF file");
  expect(() => readGltfJson(new TextEncoder().encode('{"asset":{"version":"1.0"}}').buffer as ArrayBuffer)).toThrow("glTF 2.0");
  const wrongVersion = glb.slice();
  new DataView(wrongVersion.buffer).setUint32(4, 1, true);
  expect(() => readGltfJson(bytes(wrongVersion))).toThrow("GLB version");
  const wrongChunk = glb.slice();
  new DataView(wrongChunk.buffer).setUint32(16, 0x004e4942, true);
  expect(() => readGltfJson(bytes(wrongChunk))).toThrow("JSON chunk");
});

test("a GLB shows its mesh, framed like an OBJ, with PBR lighting and no extra requests", async () => {
  const { stage, renderer } = setup();
  const { main } = buildModel({ layout: "glb", color: [0.8, 0.4, 0.2, 1], metallic: 1, roughness: 0.3 });
  serve({ [item.url]: main });
  const scene = await prepareModelScene(stage, item, new AbortController().signal);
  expect(network).toEqual([item.url]);
  const [mesh] = meshes(stage);
  expect(mesh.material).toBeInstanceOf(MeshStandardMaterial);
  const box = new Box3().setFromObject(stage.scene);
  expect(box.getSize(new Vector3()).x).toBeCloseTo(3);
  expect(box.getCenter(new Vector3()).length()).toBeLessThan(1e-6);
  expect(scene.home.position.toArray()).toEqual([3, 3, 3]);
  expect(scene.textureLoadFailed).toBe(false);
  // Image-based lighting built in code, never a file: the metal is not black.
  expect(stage.scene.environment).toBe(environmentTarget.texture);
  expect(renderer.toneMapping).not.toBe(0);
  stage.dispose();
  expect(environmentTarget.dispose).toHaveBeenCalledOnce();
});

test("fit-to-container, camera-position and camera-target apply to a GLB", async () => {
  const { stage } = setup(100, 800);
  serve({ [item.url]: buildModel({ layout: "glb" }).main });
  const fitted = await prepareModelScene(stage, { ...item, fitToContainer: true }, new AbortController().signal);
  expect(fitted.home.position.toArray()).not.toEqual([3, 3, 3]);
  expect(fitted.home.target.length()).toBeLessThan(1e-6);
  const explicit = setup();
  const placed = await prepareModelScene(explicit.stage, {
    ...item, fitToContainer: true, cameraPosition: "9,8,7", cameraTarget: "1,2,3",
  }, new AbortController().signal);
  expect(placed.home.position.toArray()).toEqual([9, 8, 7]);
  expect(placed.home.target.toArray()).toEqual([1, 2, 3]);
});

test("show-texture=false replaces the materials with gray and restores the originals", async () => {
  const { stage } = setup();
  serve({ [item.url]: buildModel({ layout: "glb", color: [1, 0, 0, 1] }).main });
  const scene = await prepareModelScene(stage, { ...item, showTexture: false }, new AbortController().signal);
  const [mesh] = meshes(stage);
  const gray = mesh.material as MeshStandardMaterial;
  expect(gray.color.getHex()).toBe(0xcccccc);
  scene.setTexture(true);
  expect(mesh.material).not.toBe(gray);
  expect((mesh.material as MeshStandardMaterial).color.r).toBeCloseTo(1);
  scene.setTexture(false);
  expect(mesh.material).toBe(gray);
});

test("an animated GLB is shown in its first pose and is not played", async () => {
  const { stage } = setup();
  serve({ [item.url]: buildModel({ layout: "glb", animated: true }).main });
  await prepareModelScene(stage, item, new AbortController().signal);
  const [mesh] = meshes(stage);
  const before = mesh.quaternion.toArray();
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await new Promise((resolve) => requestAnimationFrame(resolve));
  // The clip turns the cube a quarter turn by t = 1; the node itself keeps its stored rotation.
  expect(mesh.quaternion.toArray()).toEqual(before);
  expect(mesh.quaternion.toArray()).toEqual([0, 0, 0, 1]);
});

test("an embedded .gltf and a URL without an extension (by content) both load", async () => {
  const embedded = buildModel({ layout: "gltf-embedded" }).main;
  const glb = buildModel({ layout: "glb" }).main;
  const url = "https://example.test/api/models/42";
  for (const [body, contentType] of [[embedded, "application/json"], [glb, "application/octet-stream"]] as const) {
    network.length = 0;
    const { stage } = setup();
    serve({ [url]: body }, { "Content-Type": contentType });
    await prepareModelScene(stage, { ...item, url }, new AbortController().signal);
    expect(meshes(stage)).toHaveLength(1);
    expect(network).toEqual([url]);
  }
});

test("a model with an extension-less URL that is an OBJ still loads as an OBJ", async () => {
  const { stage } = setup();
  const url = "https://example.test/api/models/7";
  serve({ [url]: "v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 2 3" }, { "Content-Type": "text/plain" });
  await prepareModelScene(stage, { ...item, url }, new AbortController().signal);
  expect(meshes(stage)).toHaveLength(1);
  expect(meshes(stage)[0].material).not.toBeInstanceOf(MeshStandardMaterial);
});

test("an external .bin is read next to the .gltf, through the same reader", async () => {
  const { stage } = setup();
  const url = "https://example.test/models/cube.gltf";
  const built = buildModel({ layout: "gltf-external", binName: "parts/cube one.bin" });
  serve({ [url]: built.main, "https://example.test/models/parts/cube%20one.bin": built.files["parts/cube one.bin"] });
  await prepareModelScene(stage, { ...item, url }, new AbortController().signal);
  expect(network.sort()).toEqual([url, "https://example.test/models/parts/cube%20one.bin"].sort());
  expect(meshes(stage)).toHaveLength(1);
});

test("a missing .bin or image is reported with its address", async () => {
  const url = "https://example.test/models/cube.gltf";
  const withBin = buildModel({ layout: "gltf-external" });
  serve({ [url]: withBin.main });
  await expect(prepareModelScene(setup().stage, { ...item, url }, new AbortController().signal))
    .rejects.toThrow("Failed to load https://example.test/models/cube.bin (HTTP 404)");
  const withImage = buildModel({ layout: "gltf-external", texture: quadrantPng() });
  serve({ [url]: withImage.main, "https://example.test/models/cube.bin": withImage.files["cube.bin"] });
  await expect(prepareModelScene(setup().stage, { ...item, url }, new AbortController().signal))
    .rejects.toThrow("Failed to load https://example.test/models/tex.png (HTTP 404)");
});

test("failures read like the OBJ ones: HTTP errors and broken files", async () => {
  serve({});
  await expect(prepareModelScene(setup().stage, item, new AbortController().signal))
    .rejects.toThrow(`Failed to load ${item.url} (HTTP 404)`);
  const glb = buildModel({ layout: "glb" }).main;
  serve({ [item.url]: glb.subarray(0, glb.length - 40) });
  await expect(prepareModelScene(setup().stage, item, new AbortController().signal)).rejects.toThrow("truncated");
  serve({ [item.url]: new TextEncoder().encode("<html>oops</html>") });
  await expect(prepareModelScene(setup().stage, item, new AbortController().signal)).rejects.toThrow("Invalid glTF file");
  await expect(prepareModelScene(setup().stage, { ...item, url: "https://example.test/m.fbx" }, new AbortController().signal))
    .rejects.toThrow("Unsupported 3D model format: .fbx");
});

test("a glb whose geometry data is broken fails instead of showing nothing", async () => {
  const built = buildModel({ layout: "glb" });
  const json = { ...built.json, buffers: [{ byteLength: 8 }] };
  serve({ [item.url]: toGlb(json, new Uint8Array(8)) });
  const { stage } = setup();
  await expect(prepareModelScene(stage, item, new AbortController().signal)).rejects.toThrow();
  expect(meshes(stage)).toHaveLength(0);
});

test.each([
  ["KHR_draco_mesh_compression", { extensionsUsed: ["KHR_draco_mesh_compression"] }, "Draco"],
  ["KHR_texture_basisu", { extensionsUsed: ["KHR_texture_basisu"], extensionsRequired: ["KHR_texture_basisu"] }, "KTX2"],
])("%s is reported as an unsupported compression", async (_name, extra, word) => {
  serve({ [item.url]: buildModel({ layout: "glb", extra }).main });
  await expect(prepareModelScene(setup().stage, item, new AbortController().signal)).rejects.toThrow(`Unsupported glTF compression: ${word}`);
});

test("a KTX2 texture with a fallback image is not an error", async () => {
  serve({ [item.url]: buildModel({ layout: "glb", extra: { extensionsUsed: ["KHR_texture_basisu"] } }).main });
  await expect(prepareModelScene(setup().stage, item, new AbortController().signal)).resolves.toHaveProperty("home");
});

test("the thumbnail path applies the byte limit to the model and to external files", async () => {
  const built = buildModel({ layout: "gltf-external" });
  const url = "https://example.test/models/cube.gltf";
  const limit = String(64 * 1024 * 1024 + 1);
  vi.stubGlobal("fetch", vi.fn(async (input: string | Request) => {
    const target = typeof input === "string" ? input : input.url;
    if (objectUrls.has(target)) return new Response(await readBlob(objectUrls.get(target)!));
    return target === url
      ? new Response(built.main as BodyInit)
      : new Response(built.files["cube.bin"] as BodyInit, { headers: { "Content-Length": limit } });
  }));
  await expect(prepareModelScene(setup().stage, { ...item, url }, new AbortController().signal, true)).rejects.toThrow("64 MiB");
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { headers: { "Content-Length": limit } })));
  await expect(prepareModelScene(setup().stage, { ...item, url }, new AbortController().signal, true)).rejects.toThrow("64 MiB");
  serve({ [url]: built.main, "https://example.test/models/cube.bin": built.files["cube.bin"] });
  await expect(prepareModelScene(setup().stage, { ...item, url }, new AbortController().signal, true)).resolves.toHaveProperty("home");
});

test("closing the viewer releases geometry, materials and the environment", async () => {
  serve({ [item.url]: buildModel({ layout: "glb" }).main });
  const geometryDispose = vi.spyOn(BufferGeometry.prototype, "dispose");
  const materialDispose = vi.spyOn(MeshStandardMaterial.prototype, "dispose");
  const renderer = new ModelRenderer();
  renderers.push(renderer);
  const host = document.createElement("div");
  host.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
  document.body.append(host);
  await renderer.mount(host, item, {
    signal: new AbortController().signal, reportInteraction: vi.fn(), reportError: vi.fn(), requestDebugRefresh: vi.fn(),
  });
  await new Promise((resolve) => requestAnimationFrame(resolve));
  await new Promise((resolve) => requestAnimationFrame(resolve));
  expect(render).toHaveBeenCalled();
  const mesh = render.mock.lastCall![0].getObjectByProperty("isMesh", true) as Mesh;
  expect(mesh).toBeInstanceOf(Mesh);
  renderer.unmount();
  expect(geometryDispose).toHaveBeenCalledWith();
  expect(geometryDispose.mock.contexts).toContain(mesh.geometry);
  expect(materialDispose.mock.contexts.length).toBeGreaterThanOrEqual(2); // the model's and the gray one
  expect(environmentTarget.dispose).toHaveBeenCalledOnce();
  expect(host.querySelector("canvas")).toBeNull();
});

test("closing while the model is still being parsed leaks nothing", async () => {
  serve({ [item.url]: buildModel({ layout: "glb" }).main });
  const controller = new AbortController();
  const parse = GLTFLoader.prototype.parseAsync;
  let parsed: Mesh | undefined;
  vi.spyOn(GLTFLoader.prototype, "parseAsync").mockImplementation(async function (this: GLTFLoader, ...args) {
    const gltf = await parse.apply(this, args);
    gltf.scene.traverse((node) => { if (node instanceof Mesh) parsed = node; });
    controller.abort(new DOMException("closed", "AbortError"));
    return gltf;
  });
  const geometryDispose = vi.spyOn(BufferGeometry.prototype, "dispose");
  const materialDispose = vi.spyOn(MeshStandardMaterial.prototype, "dispose");
  const { stage } = setup();
  await expect(prepareModelScene(stage, item, controller.signal)).rejects.toThrow("closed");
  expect(parsed).toBeInstanceOf(Mesh);
  expect(geometryDispose.mock.contexts).toContain(parsed!.geometry);
  expect(materialDispose.mock.contexts).toContain(parsed!.material);
  expect(stage.scene.environment).toBeNull();
  expect(environmentTarget.dispose).not.toHaveBeenCalled();
  expect(meshes(stage)).toHaveLength(0);
});

test("closing while a file is downloading cancels the request", async () => {
  const controller = new AbortController();
  vi.stubGlobal("fetch", vi.fn((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
    init.signal?.addEventListener("abort", () => reject(init.signal!.reason));
  })));
  const pending = prepareModelScene(setup().stage, item, controller.signal);
  controller.abort(new DOMException("closed", "AbortError"));
  await expect(pending).rejects.toThrow("closed");
});

test("material-url is ignored for a glTF model", async () => {
  serve({ [item.url]: buildModel({ layout: "glb" }).main });
  const scene = await prepareModelScene(setup().stage, { ...item, materialUrl: "https://example.test/models/cube.mtl" }, new AbortController().signal);
  expect(network).toEqual([item.url]);
  expect(scene.textureLoadFailed).toBe(false);
});

test("the OBJ materials stay Phong, so a GLB does not change how an OBJ looks", async () => {
  const { stage } = setup();
  serve({ "https://example.test/models/a.obj": "v 0 0 0\nv 2 0 0\nv 0 2 0\nf 1 2 3" });
  await prepareModelScene(stage, { ...item, url: "https://example.test/models/a.obj" }, new AbortController().signal);
  expect(stage.scene.environment).toBeNull();
  const [mesh] = meshes(stage);
  expect(mesh.material).not.toBeInstanceOf(MeshBasicMaterial);
  expect(PMREMGenerator.prototype.fromScene).not.toHaveBeenCalled();
});

test("a Meshopt-compressed GLB is decoded with the bundled decoder and no extra request", async () => {
  const glb = meshoptCubeGlb();
  expect(new TextDecoder().decode(glb)).toContain("EXT_meshopt_compression");
  const { stage } = setup();
  serve({ [item.url]: glb });
  await prepareModelScene(stage, item, new AbortController().signal);
  expect(network).toEqual([item.url]);
  const [mesh] = meshes(stage);
  expect(mesh.geometry.getAttribute("position").count).toBe(24);
  expect(mesh.geometry.getIndex()!.count).toBe(36);
  const box = new Box3().setFromObject(stage.scene);
  expect(box.getSize(new Vector3()).toArray().map((v) => Math.round(v * 1000) / 1000)).toEqual([3, 3, 3]);
});
