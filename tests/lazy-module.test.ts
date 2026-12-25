import { afterEach, expect, test, vi } from "vitest";
import { LazyModuleError, loadLazyModule } from "../src/utils/lazy-module";
import { ThumbnailQueue } from "../src/thumbnails/queue";
import type { MediaItem } from "../src/core/media-item";

afterEach(() => {
  vi.doUnmock("../src/components/viewer/renderers/panorama-renderer");
  vi.doUnmock("../src/components/viewer/renderers/model-renderer");
  vi.doUnmock("../src/components/viewer/renderers/three-stage");
  vi.resetModules();
});

test("loadLazyModule names what could not be loaded and keeps the original error as the cause", async () => {
  const cause = new TypeError("Failed to fetch dynamically imported module: ./x.js");
  const failure = await loadLazyModule(() => Promise.reject(cause), "3D model renderer").catch((error) => error);
  expect(failure).toBeInstanceOf(LazyModuleError);
  expect(failure.message).toBe("Failed to load the 3D model renderer (Failed to fetch dynamically imported module: ./x.js)");
  expect(failure.cause).toBe(cause);
});

test("loadLazyModule does not remember a failure: the next call loads again", async () => {
  const load = vi.fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ ok: true });
  await expect(loadLazyModule(load, "renderer")).rejects.toThrow("Failed to load the renderer (offline)");
  await expect(loadLazyModule(load, "renderer")).resolves.toEqual({ ok: true });
  expect(load).toHaveBeenCalledTimes(2);
});

test("the registry loads the panorama and model renderers only when asked, and only once", async () => {
  vi.resetModules();
  const loaded: string[] = [];
  vi.doMock("../src/components/viewer/renderers/panorama-renderer", () => {
    loaded.push("panorama");
    return { PanoramaRenderer: class { unmount() {} } };
  });
  vi.doMock("../src/components/viewer/renderers/model-renderer", () => {
    loaded.push("model");
    return { ModelRenderer: class { unmount() {} } };
  });
  const { createRenderer } = await import("../src/components/viewer/renderers/registry");
  for (const type of ["image", "video", "youtube"] as const) (await createRenderer(type)).unmount();
  expect(loaded).toEqual([]);

  for (let i = 0; i < 3; i++) (await createRenderer("panorama")).unmount();
  expect(loaded).toEqual(["panorama"]);
  for (let i = 0; i < 3; i++) (await createRenderer("3dmodel")).unmount();
  expect(loaded).toEqual(["panorama", "model"]);
});

test("a chunk that cannot be loaded fails mount with a message that says why, and the next open loads again", async () => {
  vi.resetModules();
  let online = false;
  vi.doMock("../src/components/viewer/renderers/model-renderer", () => {
    if (!online) throw new TypeError("Failed to fetch dynamically imported module");
    return { ModelRenderer: class { unmount() {} } };
  });
  const { createRenderer } = await import("../src/components/viewer/renderers/registry");
  const { LazyModuleError: Failure } = await import("../src/utils/lazy-module");
  const first = await createRenderer("3dmodel").catch((error) => error);
  expect(first).toBeInstanceOf(Failure);
  expect(first.message).toContain("Failed to load the 3D model renderer");
  online = true;
  vi.resetModules();
  const retried = await (await import("../src/components/viewer/renderers/registry")).createRenderer("3dmodel");
  retried.unmount();
});

const model: MediaItem = { type: "3dmodel", url: "https://example.com/m.obj" } as MediaItem;

test("a thumbnail whose chunk could not be loaded is not remembered as failed", async () => {
  const generate = vi.fn()
    .mockRejectedValueOnce(new LazyModuleError("3D stage", new Error("offline")))
    .mockResolvedValueOnce(new Blob(["thumb"]));
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: () => "blob:thumb" }));
  const queue = new ThumbnailQueue({ generate, cache: Promise.reject(new Error("no storage")) });
  await expect(queue.request(model, 0)).resolves.toBeNull();
  await expect(queue.request(model, 0)).resolves.toBe("blob:thumb");
  expect(generate).toHaveBeenCalledTimes(2);
  vi.unstubAllGlobals();
});

test("a real generation failure is still remembered", async () => {
  const generate = vi.fn().mockRejectedValue(new Error("bad model"));
  const queue = new ThumbnailQueue({ generate, cache: Promise.reject(new Error("no storage")) });
  await expect(queue.request(model, 0)).resolves.toBeNull();
  await expect(queue.request(model, 0)).resolves.toBeNull();
  expect(generate).toHaveBeenCalledTimes(1);
});

test("generateThumbnail creates nothing on the page when the three.js chunk cannot be loaded", async () => {
  vi.resetModules();
  vi.doMock("../src/components/viewer/renderers/three-stage", () => {
    throw new TypeError("Failed to fetch dynamically imported module");
  });
  const { generateThumbnail } = await import("../src/thumbnails/generate");
  await expect(generateThumbnail(model)).rejects.toThrow("Failed to load the 3D stage");
  expect(document.body.children.length).toBe(0);
});
