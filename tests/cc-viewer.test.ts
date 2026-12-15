import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import "../src/components/viewer/cc-viewer";
import type { RendererContext } from "../src/components/viewer/renderers/types";
import { CONTROLS_HINT, FEEL } from "../src/core/feel";
import type { MediaItem } from "../src/core/media-item";

const { createRenderer } = vi.hoisted(() => ({ createRenderer: vi.fn() }));
vi.mock("../src/components/viewer/renderers/registry", () => ({
  createRenderer
}));

const item: MediaItem = {
  type: "image",
  url: "example.png",
  thumbnailUrl: "",
  caption: "Caption",
  fitToContainer: false,
  debugMode: false
};

function deferred() {
  let resolve!: () => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function fakeRenderer(load = Promise.resolve()) {
  return {
    mount: vi.fn(
      (host: HTMLElement, _item: MediaItem, _ctx: RendererContext) => {
        host.append(document.createElement("canvas"));
        return load;
      }
    ),
    unmount: vi.fn()
  };
}

function key(key: string) {
  window.dispatchEvent(new KeyboardEvent("keydown", { key }));
}

const flush = async () => {
  await Promise.resolve();
  await Promise.resolve();
};

describe("cc-viewer", () => {
  let viewer: HTMLElementTagNameMap["cc-viewer"];
  let root: ShadowRoot;

  const el = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const click = (selector: string) => el(selector).click();

  beforeEach(() => {
    createRenderer.mockReset().mockImplementation(async () => fakeRenderer());
    viewer = document.createElement("cc-viewer");
    document.body.append(viewer);
    root = viewer.shadowRoot!;
  });

  afterEach(() => {
    viewer.remove();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  test("opens a black backdrop and shows a spinner until mount resolves", async () => {
    const loading = deferred();
    createRenderer.mockResolvedValueOnce(fakeRenderer(loading.promise));

    viewer.open([item], 0);
    expect(el(".backdrop").hidden).toBe(false);
    expect(el("style").textContent).toMatch(
      /\.backdrop\s*\{[^}]*background:\s*#000/
    );
    expect(el(".spinner").hidden).toBe(false);
    await flush();
    expect(el(".spinner").hidden).toBe(false);

    loading.resolve();
    await flush();
    expect(el(".spinner").hidden).toBe(true);
  });

  test("shows an error when mount rejects without an unhandled rejection", async () => {
    const loading = deferred();
    createRenderer.mockResolvedValueOnce(fakeRenderer(loading.promise));
    const unhandled = vi.fn();
    window.addEventListener("unhandledrejection", unhandled, { once: true });

    try {
      viewer.open([item], 0);
      await flush();
      loading.reject(new Error("Network error"));
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(el(".spinner").hidden).toBe(true);
      expect(el(".viewer-error").hidden).toBe(false);
      expect(el(".viewer-error").textContent).toBe("Network error");
      expect(unhandled).not.toHaveBeenCalled();
    } finally {
      window.removeEventListener("unhandledrejection", unhandled);
    }
  });

  test("buttons and arrow keys change index and dispatch composed, bubbling events", () => {
    const container = document.createElement("div");
    document.body.append(container);
    container.attachShadow({ mode: "open" }).append(viewer);
    const changes = vi.fn();
    container.addEventListener("cc-viewer-index-change", changes);

    viewer.open([item, item, item], 0);
    expect(el(".nav-prev").hidden).toBe(true);
    click(".nav-next");
    key("ArrowRight");
    expect(el(".nav-next").hidden).toBe(true);
    key("ArrowRight");
    click(".nav-prev");
    key("ArrowLeft");

    expect(viewer.index).toBe(0);
    expect(changes.mock.calls.map(([event]) => event.detail.index)).toEqual([
      1, 2, 1, 0
    ]);
    expect(
      changes.mock.calls.every(([event]) => event.bubbles && event.composed)
    ).toBe(true);
  });

  test("loop navigation wraps and a caption dot jumps directly", () => {
    const changes = vi.fn();
    viewer.addEventListener("cc-viewer-index-change", changes);
    viewer.open([item, item, item], 0, { loop: true });

    expect(el(".nav-prev").hidden).toBe(false);
    click(".nav-prev");
    expect(viewer.index).toBe(2);
    key("ArrowRight");
    expect(viewer.index).toBe(0);
    click('[aria-label="Slide 2"]');
    expect(viewer.index).toBe(1);
    expect(changes.mock.calls.map(([event]) => event.detail.index)).toEqual([
      2, 0, 1
    ]);
  });

  test("Esc closes, releases the renderer once and dispatches a close event", async () => {
    const renderer = fakeRenderer();
    createRenderer.mockResolvedValueOnce(renderer);
    const closed = vi.fn();
    const container = document.createElement("div");
    document.body.append(container);
    container.attachShadow({ mode: "open" }).append(viewer);
    container.addEventListener("cc-viewer-close", closed);

    viewer.open([item], 0);
    await flush();
    key("Escape");
    viewer.close();
    key("Escape");

    expect(el(".backdrop").hidden).toBe(true);
    expect(renderer.unmount).toHaveBeenCalledTimes(1);
    expect(renderer.mount.mock.calls[0][2].signal.aborted).toBe(true);
    expect(closed).toHaveBeenCalledTimes(1);
    expect(closed.mock.calls[0][0]).toMatchObject({
      bubbles: true,
      composed: true
    });
  });

  test("aborts stale mounts on rapid navigation and isolates late DOM writes", async () => {
    const firstLoad = deferred();
    const secondLoad = deferred();
    const first = fakeRenderer(firstLoad.promise);
    const second = fakeRenderer(secondLoad.promise);
    const third = fakeRenderer();
    createRenderer
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second)
      .mockResolvedValueOnce(third);

    viewer.open([item, item, item], 0);
    await flush();
    click(".nav-next");
    await flush();
    click(".nav-next");
    await flush();

    for (const stale of [first, second]) {
      const [host, , context] = stale.mount.mock.calls[0];
      expect(context.signal.aborted).toBe(true);
      expect(stale.unmount).toHaveBeenCalledTimes(1);
      host.append(document.createElement("canvas"));
      context.reportInteraction();
      context.reportError(new Error("Stale playback error"));
    }
    firstLoad.resolve();
    secondLoad.reject(new Error("Stale failure"));
    await flush();

    expect(viewer.index).toBe(2);
    expect(el(".renderer-host").children).toHaveLength(1);
    expect(root.querySelectorAll("canvas")).toHaveLength(1);
    expect(el(".viewer-error").hidden).toBe(true);
    expect(el(".caption").hidden).toBe(false);
  });

  test("does not mount a renderer whose factory resolves after closing", async () => {
    const factory = deferred();
    const renderer = fakeRenderer();
    createRenderer.mockReturnValueOnce(factory.promise.then(() => renderer));
    viewer.open([item], 0);
    viewer.close();

    factory.resolve();
    await flush();
    expect(renderer.mount).not.toHaveBeenCalled();
    expect(renderer.unmount).toHaveBeenCalledTimes(1);
    expect(root.querySelector("canvas")).toBeNull();
  });

  test("hides the caption on interaction and restores it on tap or mouse movement", async () => {
    vi.useFakeTimers();
    const renderer = fakeRenderer();
    createRenderer.mockResolvedValueOnce(renderer);

    viewer.open([item], 0);
    await flush();
    const [host, , context] = renderer.mount.mock.calls[0];
    const canvas = host.querySelector("canvas")!;
    const capture = vi.fn();
    el(".content").setPointerCapture = capture;
    const point = { bubbles: true, pointerId: 1, pointerType: "touch" };

    context.reportInteraction();
    expect(el(".caption").hidden).toBe(true);
    expect(el(".backdrop").classList.contains("bar-hidden")).toBe(true);
    canvas.dispatchEvent(new PointerEvent("pointerdown", point));
    canvas.dispatchEvent(
      new PointerEvent("pointermove", { ...point, clientX: 50 })
    );
    canvas.dispatchEvent(
      new PointerEvent("pointerup", { ...point, clientX: 50 })
    );
    expect(el(".caption").hidden).toBe(true);

    canvas.dispatchEvent(new PointerEvent("pointerdown", point));
    canvas.dispatchEvent(new PointerEvent("pointerup", point));
    expect(capture).not.toHaveBeenCalled();
    expect(el(".caption").hidden).toBe(false);
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(true);

    canvas.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse" })
    );
    expect(el(".caption").hidden).toBe(false);
  });

  test("keeps the YouTube caption and buttons visible and restores overlay behavior on navigation", async () => {
    vi.useFakeTimers();
    const youtube = { ...fakeRenderer(), reservesBottomBar: true };
    createRenderer
      .mockResolvedValueOnce(fakeRenderer())
      .mockResolvedValueOnce(youtube);

    viewer.open([item, { ...item, type: "youtube" }, item], 0);
    await flush();
    click(".nav-next");
    await flush();

    expect(el(".viewport").classList.contains("reserve-bottom-bar")).toBe(true);
    youtube.mount.mock.calls[0][2].reportInteraction();
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(false);
    expect(el(".backdrop").classList.contains("bar-hidden")).toBe(false);
    for (const selector of [".nav-prev", ".nav-next", ".nav-close"]) {
      expect(el(selector).hidden).toBe(false);
    }

    click(".nav-next");
    await flush();
    expect(el(".viewport").classList.contains("reserve-bottom-bar")).toBe(false);
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(true);
  });

  test("shows renderer debug entries and the localized hint only for debug items", async () => {
    vi.useFakeTimers();
    vi.spyOn(navigator, "language", "get").mockReturnValue("ja-JP");
    const renderer = {
      ...fakeRenderer(),
      debugEntries: vi.fn().mockReturnValue([
        { label: "Camera position", value: "1,2,3" },
        { label: "Camera target", value: "0,0,0" }
      ])
    };
    createRenderer.mockResolvedValueOnce(renderer);

    viewer.open([{ ...item, debugMode: true }, item], 0);
    await flush();
    expect(el(".debug-panel").hidden).toBe(false);
    // 説明とデバッグ欄は上の帯の中で縦に積む（重ならない）
    expect(el(".debug-panel").parentElement).toBe(el(".help-panel").parentElement);
    expect(el("style").textContent).toMatch(
      /\.debug-panel\s*\{[^}]*monospace/
    );
    expect(
      [...el(".debug-panel").children].map((row) => row.textContent)
    ).toEqual([
      "Camera position: 1,2,3",
      "Camera target: 0,0,0",
      CONTROLS_HINT.ja
    ]);

    renderer.debugEntries.mockReturnValue([
      { label: "Camera position", value: "4,5,6" }
    ]);
    renderer.mount.mock.calls[0][2].requestDebugRefresh();
    expect(el(".debug-panel").textContent).toContain("4,5,6");
    renderer.debugEntries.mockReturnValue([
      { label: "Camera position", value: "7,8,9" }
    ]);
    vi.advanceTimersByTime(250);
    expect(el(".debug-panel").textContent).toContain("7,8,9");

    click(".nav-next");
    expect(el(".debug-panel").hidden).toBe(true);
    expect(el(".debug-panel").textContent).toBe("");
    const calls = renderer.debugEntries.mock.calls.length;
    vi.advanceTimersByTime(250);
    expect(renderer.debugEntries).toHaveBeenCalledTimes(calls);
  });

  test("shows media-specific controls styled alongside the common buttons", async () => {
    const button = document.createElement("button");
    button.textContent = "Texture";
    const renderer = { ...fakeRenderer(), mediaControls: () => [button] };
    createRenderer.mockResolvedValueOnce(renderer);
    viewer.open([item, item], 0);
    await flush();
    expect(root.querySelector(".media-controls > .nav-button")).toBe(button);
    click(".nav-next");
    expect(button.isConnected).toBe(false);
  });

  test("dims every viewer button, including media controls, to .6 when the caption bar is hidden", async () => {
    vi.useFakeTimers();
    const button = document.createElement("button");
    createRenderer.mockResolvedValueOnce({ ...fakeRenderer(), mediaControls: () => [button] });
    viewer.open([item, item], 0, { loop: true });
    await flush();
    vi.advanceTimersByTime(FEEL.barHideDelayMs);

    expect(el(".caption").hidden).toBe(true);
    const selector = el("style").textContent!
      .match(/([^{}]+)\{\s*opacity:\s*\.6;\s*\}/)?.[1].trim();
    expect(selector).toBeDefined();
    expect([...root.querySelectorAll(selector!)]).toEqual([
      button, el(".nav-help"), el(".nav-close"), el(".nav-prev"), el(".nav-next")
    ]);
    expect(button.isConnected).toBe(true);
  });

  test("the bar stays while focus is in it, and comes back on keys and focus", async () => {
    vi.useFakeTimers();
    viewer.open([item, item, item], 0, { loop: true });
    await flush();
    // マウスやタッチで点を押しただけ（:focus-visible でない）なら、ふだんどおり隠す
    root.querySelectorAll<HTMLButtonElement>(".cc-bar-dot")[1].focus();
    root.querySelectorAll<HTMLButtonElement>(".cc-bar-dot")[1].click();
    await flush();
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(true);

    // キーボードのフォーカス（:focus-visible）がある間は隠さない
    const matches = Element.prototype.matches;
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
      return selector === ":focus-visible" ? this.classList.contains("cc-bar-dot") : matches.call(this, selector);
    });
    key("Tab");
    const dot = root.querySelectorAll<HTMLButtonElement>(".cc-bar-dot")[2];
    dot.focus();
    dot.click();
    await flush();
    vi.advanceTimersByTime(FEEL.barHideDelayMs * 3);
    expect(el(".caption").hidden).toBe(false);
    expect((root.activeElement as HTMLElement).dataset.index).toBe("2");

    el<HTMLElement>(".nav-close").focus();
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(true);
    key("Tab");
    expect(el(".caption").hidden).toBe(false);
  });

  test("Escape closes the help first, returning focus to where it was, then the viewer", () => {
    viewer.open([item, item], 0, { loop: true });
    el<HTMLButtonElement>(".nav-next").focus();
    key("?");
    expect(el(".help-panel").hidden).toBe(false);
    key("Escape");
    expect(el(".help-panel").hidden).toBe(true);
    expect(root.activeElement).toBe(el(".nav-next"));
    expect(el(".backdrop").hidden).toBe(false);
    key("Escape");
    expect(el(".backdrop").hidden).toBe(true);
  });

  test("switches dots and n / N when the window is resized", () => {
    const width = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      viewer.open([item, item, item, item, item], 0, { loop: true });
      expect(root.querySelectorAll(".cc-bar-dot")).toHaveLength(5);
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
      window.dispatchEvent(new Event("resize"));
      expect(root.querySelectorAll(".cc-bar-dot")).toHaveLength(0);
      expect(el(".cc-bar-counter").textContent).toBe("1 / 5");
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    }
  });

  test("focus in the bar moves to the media when the bar hides", async () => {
    vi.useFakeTimers();
    viewer.open([item, item, item], 0, { loop: true });
    await flush();
    const dot = root.querySelectorAll<HTMLButtonElement>(".cc-bar-dot")[1];
    dot.focus();
    dot.click();
    await flush();
    vi.advanceTimersByTime(FEEL.barHideDelayMs);
    expect(el(".caption").hidden).toBe(true);
    expect(root.activeElement).toBe(el(".content"));
  });

  test("a focused dot moves to the n / N field when a resize turns dots into a counter", () => {
    const width = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 1280 });
      viewer.open([item, item, item, item, item], 0, { loop: true });
      root.querySelectorAll<HTMLButtonElement>(".cc-bar-dot")[0].focus();
      Object.defineProperty(window, "innerWidth", { configurable: true, value: 360 });
      window.dispatchEvent(new Event("resize"));
      expect(root.activeElement).toBe(el(".cc-bar-counter"));
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    }
  });

  test("help shows the reset key in the media's own words once the renderer is ready", async () => {
    createRenderer.mockImplementation(async () => ({ ...fakeRenderer(), resetView: vi.fn() }));
    viewer.open([{ ...item, type: "3dmodel" }, { ...item, type: "panorama" }], 0, { loop: true });
    key("?");
    await flush();
    const lines = () => [...root.querySelectorAll(".help-panel li")].map((li) => li.textContent);
    expect(lines()).toContain("0: reset camera");
    expect(lines()).toContain("Double-click / double-tap: reset camera");
    key("ArrowRight");
    await flush();
    expect(lines()).toContain("0: reset direction");
  });

  test("focus on a media control returns to the same kind of control after navigation", async () => {
    const makeControls = () => {
      const zoom = document.createElement("button");
      zoom.className = "image-control image-zoom-in";
      return [zoom];
    };
    createRenderer.mockImplementation(async () => {
      const controls = makeControls();
      return { ...fakeRenderer(), mediaControls: () => controls };
    });
    viewer.open([item, item], 0, { loop: true });
    await flush();
    root.querySelector<HTMLElement>(".image-zoom-in")!.focus();
    key("ArrowRight");
    expect(root.activeElement).toBe(el(".content"));
    await flush();
    await flush();
    expect((root.activeElement as HTMLElement).classList.contains("image-zoom-in")).toBe(true);
  });

  test("two viewers restore the page overflow only after both close", () => {
    document.documentElement.style.overflow = "auto";
    const other = document.createElement("cc-viewer");
    document.body.append(other);
    viewer.open([item], 0);
    other.open([item], 0);
    viewer.close();
    expect(document.documentElement.style.overflow).toBe("hidden");
    other.close();
    expect(document.documentElement.style.overflow).toBe("auto");
    other.remove();
    document.documentElement.style.overflow = "";
  });

  test("pressing the media keeps focus inside the viewer", () => {
    viewer.open([item], 0);
    el(".content").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    expect(root.activeElement).toBe(el(".content"));
  });

  test("rejects the 1.x open(url, type, attributes) call with a clear error", () => {
    const legacy = viewer.open as unknown as (...args: unknown[]) => void;
    expect(() => legacy.call(viewer, "photo.jpg", "image", {})).toThrow(/open\(url, type, attributes\) was removed in 2\.0/);
    expect(el(".backdrop").hidden).not.toBe(false);
  });

  test("accepts items with only url and type (MediaItemInput)", async () => {
    viewer.open([{ url: "a.png", type: "image" }], 0);
    await flush();
    expect(el(".backdrop").hidden).toBe(false);
    expect(el(".cc-bar-caption")).toBeNull();
  });

  test("is a modal dialog that locks page scrolling while open", () => {
    document.documentElement.style.overflow = "scroll";
    viewer.open([item], 0);
    expect(el(".backdrop").getAttribute("role")).toBe("dialog");
    expect(el(".backdrop").getAttribute("aria-modal")).toBe("true");
    expect(document.documentElement.style.overflow).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");
    viewer.close();
    expect(document.documentElement.style.overflow).toBe("scroll");
    expect(document.body.style.overflow).toBe("");
    document.documentElement.style.overflow = "";
  });

  test("Tab and Shift+Tab cycle inside the viewer", async () => {
    viewer.open([item, item], 0, { loop: true });
    await flush();
    const tab = (shiftKey = false) => {
      const event = new KeyboardEvent("keydown", { key: "Tab", shiftKey, cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const focusables = Array.from(root.querySelectorAll<HTMLElement>("button")).filter(
      (button) => !button.closest("[hidden]")
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    last.focus();
    expect(tab()).toBe(true);
    expect(root.activeElement).toBe(first);
    expect(tab(true)).toBe(true);
    expect(root.activeElement).toBe(last);
    focusables[1].focus();
    expect(tab()).toBe(false); // 途中はブラウザの既定の移動に任せる
  });

  test("focus that escapes to the page is brought back into the viewer", () => {
    const outside = document.createElement("button");
    document.body.append(outside);
    viewer.open([item], 0);
    outside.focus();
    expect(root.activeElement).toBe(el(".nav-close"));
    outside.remove();
  });

  test("returns focus to the element inside a shadow root that opened it", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const opener = document.createElement("button");
    shadow.append(opener);
    document.body.append(host);
    opener.focus();
    viewer.open([item], 0);
    viewer.close();
    expect(shadow.activeElement).toBe(opener);
    host.remove();
  });

  test("keyboard zoom, reset, and rotate go to the renderer when it supports them", async () => {
    const renderer = { ...fakeRenderer(), zoomBy: vi.fn(), resetView: vi.fn(), rotateBy: vi.fn() };
    createRenderer.mockResolvedValueOnce(renderer);
    viewer.open([item], 0);
    await flush();
    for (const name of ["+", "-", "0", "r", "R", "l", "L"]) key(name);
    expect(renderer.zoomBy.mock.calls).toEqual([[1.25], [0.8]]);
    expect(renderer.resetView).toHaveBeenCalledTimes(1);
    expect(renderer.rotateBy.mock.calls).toEqual([[90], [90], [-90], [-90]]);
    const ctrl = new KeyboardEvent("keydown", { key: "-", ctrlKey: true, cancelable: true });
    window.dispatchEvent(ctrl);
    expect(ctrl.defaultPrevented).toBe(false);
  });

  test("the help button shows the controls without debug-mode", () => {
    viewer.open([item], 0);
    const help = el<HTMLButtonElement>(".nav-help");
    expect(help.getAttribute("aria-label")).toBeTruthy();
    expect(help.getAttribute("aria-expanded")).toBe("false");
    help.click();
    expect(help.getAttribute("aria-expanded")).toBe("true");
    expect(el(".help-panel").hidden).toBe(false);
    const lines = [...root.querySelectorAll(".help-panel li")].map((li) => li.textContent);
    // 画像のポインタ操作だけを出す（3D 向けの回転・平行移動は出さない）
    expect(lines).toContain("Drag (one or two fingers, left or right button): move");
    expect(lines.some((line) => line!.includes("rotate"))).toBe(false);
    expect(lines).toContain("Esc: close");
    key("?");
    expect(el(".help-panel").hidden).toBe(true);
  });

  test("hides previous and next for a single item even in loop mode", () => {
    viewer.open([item], 0, { loop: true });
    expect(el(".nav-prev").hidden).toBe(true);
    expect(el(".nav-next").hidden).toBe(true);
  });
});
