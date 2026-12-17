import { FEEL } from "@/core/feel";
import { GestureInterpreter, type GestureEvent } from "@/core/gesture";
import type { MediaItem } from "@/core/media-item";
import { containSize } from "./fit";
import type { MediaRenderer, RendererContext } from "./types";

export interface View2D {
  scale: number;
  x: number;
  y: number;
}

export function zoomAt(
  state: View2D,
  factor: number,
  cx: number,
  cy: number,
  limits: { min: number; max: number }
): View2D {
  const scale = Math.min(limits.max, Math.max(limits.min, state.scale * factor));
  const ratio = scale / state.scale;
  return {
    scale,
    x: cx - (cx - state.x) * ratio,
    y: cy - (cy - state.y) * ratio
  };
}

/** Zoom factor for one press of the zoom buttons or the + / - keys. */
export const IMAGE_ZOOM_STEP = 1.25;

interface ImageControl {
  className: string;
  label: string;
  text: string;
  keys: string;
  shortcut: string;
  run: () => void;
}

/**
 * 「画面に合わせる」の印：画面の枠と、その中の絵へ左右から向かう矢印。
 * 倍率の表示（1×）や全画面の印（四隅の括弧）と取り違えないよう、枠の中へ収める形にする
 */
const FIT_ICON = "fit";
function fitIcon(doc: Document): SVGSVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = doc.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "22");
  svg.setAttribute("height", "22");
  svg.setAttribute("aria-hidden", "true");
  for (const [d, width] of [
    ["M2.5 4.5h19v15h-19z", "1.5"], // 画面の枠
    ["M9.5 9h5v6h-5z", "1.5"], // 枠に合わせる絵
    ["M4 12h4M6.5 10.5 8 12l-1.5 1.5M20 12h-4M17.5 10.5 16 12l1.5 1.5", "1.5"] // 左右から絵へ向かう矢印
  ] as const) {
    const path = doc.createElementNS(ns, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", width);
    path.setAttribute("stroke-linejoin", "round");
    svg.append(path);
  }
  return svg;
}

export class ImageRenderer implements MediaRenderer {
  private dispose?: () => void;
  private view: View2D = { scale: 1, x: 0, y: 0 };
  private rotation = 0;
  private image?: HTMLImageElement;
  private refit?: () => void;
  private controls: HTMLElement[] = [];

  mount(host: HTMLElement, item: MediaItem, ctx: RendererContext): Promise<void> {
    if (ctx.signal.aborted) return Promise.reject(ctx.signal.reason);
    if (!item.url) return Promise.reject(new Error("No image URL provided"));

    const image = host.ownerDocument.createElement("img");
    image.alt = "";
    image.draggable = false;
    image.style.display = "block";
    image.style.maxWidth = "none";
    image.style.maxHeight = "none";
    image.style.userSelect = "none";
    image.style.touchAction = "none";
    image.style.transformOrigin = "center center";
    image.style.willChange = "transform";
    image.style.cursor = "grab";
    this.image = image;
    this.view = { scale: 1, x: 0, y: 0 };
    this.rotation = 0;
    this.controls = this.createControls(host.ownerDocument);

    return new Promise((resolve, reject) => {
      const listeners = new AbortController();
      const options = { signal: listeners.signal };
      let ready = false;
      let settled = false;
      let resizeObserver: ResizeObserver | undefined;
      const rejectOnce = (error: unknown) => {
        if (settled) return;
        settled = true;
        reject(error);
      };
      const fit = () => {
        if (!image.naturalWidth || !image.naturalHeight) return;
        const rect = host.getBoundingClientRect();
        // 横倒し（90°・270°）のときは、回した後の外形が枠に収まるように縦横を入れ替えて測る
        const sideways = Math.abs(this.rotation / 90) % 2 === 1;
        const aspect = image.naturalWidth / image.naturalHeight;
        const size = containSize(rect.width, rect.height, sideways ? 1 / aspect : aspect);
        const width = sideways ? size.height : size.width;
        const height = sideways ? size.width : size.height;
        image.style.width = `${width}px`;
        image.style.height = `${height}px`;
        // 回す前の外形が枠からはみ出しても中央に置く（grid の中央揃えははみ出すと左上に寄る）
        image.style.position = "absolute";
        image.style.left = `calc(50% - ${width / 2}px)`;
        image.style.top = `calc(50% - ${height / 2}px)`;
        this.resetView();
      };
      this.refit = fit;
      const loaded = () => {
        if (!image.naturalWidth || !image.naturalHeight) {
          failed();
          return;
        }
        ready = true;
        settled = true;
        fit();
        resizeObserver = new ResizeObserver(fit);
        resizeObserver.observe(host);
        resolve();
      };
      const failed = () => {
        const error = new Error(`Failed to load image: ${item.url}`);
        if (ready) {
          ctx.reportError(error);
          return;
        }
        rejectOnce(error);
      };
      const onGesture = (event: GestureEvent) => {
        if (event.kind === "start") {
          ctx.reportInteraction();
        } else if (event.kind === "rotate" || event.kind === "pan") {
          this.view = {
            ...this.view,
            x: this.view.x + event.dx * FEEL.panSpeed,
            y: this.view.y + event.dy * FEEL.panSpeed
          };
          this.renderView();
        } else if (event.kind === "zoom") {
          const rect = host.getBoundingClientRect();
          this.view = zoomAt(
            this.view,
            event.factor,
            event.cx - rect.width / 2,
            event.cy - rect.height / 2,
            { min: FEEL.imageMinZoom, max: FEEL.imageMaxZoom }
          );
          this.renderView();
        } else if (event.kind === "reset") {
          this.resetView();
        }
      };
      const gestures = new GestureInterpreter(host, onGesture);
      const dispose = () => {
        if (this.dispose === dispose) this.dispose = undefined;
        listeners.abort();
        gestures.dispose();
        resizeObserver?.disconnect();
        image.removeAttribute("src");
        image.remove();
        this.image = undefined;
        this.refit = undefined;
        this.controls = [];
        rejectOnce(new DOMException("Image load aborted", "AbortError"));
      };
      this.dispose = dispose;

      image.addEventListener("load", loaded, { ...options, once: true });
      image.addEventListener("error", failed, options);
      ctx.signal.addEventListener("abort", dispose, { ...options, once: true });
      host.append(image);
      image.setAttribute("src", item.url);
    });
  }

  unmount(): void {
    this.dispose?.();
  }

  /** Return to the fitted size and position. The rotation is kept. */
  resetView(): void {
    this.view = { scale: 1, x: 0, y: 0 };
    this.renderView();
  }

  zoomBy(factor: number): void {
    if (!this.image) return;
    this.view = zoomAt(this.view, factor, 0, 0, {
      min: FEEL.imageMinZoom,
      max: FEEL.imageMaxZoom
    });
    this.renderView();
  }

  /**
   * Rotate around the view center. In the fitted view (zoom 1, no pan) the rotated image is
   * fitted again so the whole picture stays visible. Otherwise the image point at the center
   * stays there and the apparent size is kept even though the fitted size changes (within the
   * zoom limits).
   */
  rotateBy(degrees: number): void {
    const image = this.image;
    if (!image) return;
    const fitted = this.view.scale === 1 && this.view.x === 0 && this.view.y === 0;
    if (fitted) {
      // 横倒しの写真を起こして全体を見る：回した後も全体が収まる fit のまま
      this.rotation = (((this.rotation + degrees) % 360) + 360) % 360;
      if (this.refit) this.refit();
      else this.renderView();
      return;
    }
    const fitScale = () =>
      image.naturalWidth ? parseFloat(image.style.width) / image.naturalWidth : 1;
    const before = fitScale();
    this.rotation = (((this.rotation + degrees) % 360) + 360) % 360;
    const { scale, x, y } = this.view;
    this.refit?.();
    const after = fitScale();
    const nextScale = Math.min(
      FEEL.imageMaxZoom,
      Math.max(FEEL.imageMinZoom, before > 0 && after > 0 ? (scale * before) / after : scale)
    );
    // 中心の点を保つ：ずれは回転させ、見かけの大きさの比（新旧の fit と倍率の積の比）で伸縮する
    const ratio = before > 0 ? (nextScale * after) / (scale * before) : 1;
    const rad = (degrees * Math.PI) / 180;
    const cos = Math.round(Math.cos(rad));
    const sin = Math.round(Math.sin(rad));
    this.view = {
      scale: nextScale,
      x: (x * cos - y * sin) * ratio + 0,
      y: (x * sin + y * cos) * ratio + 0
    };
    this.renderView();
  }

  mediaControls(): HTMLElement[] {
    return this.controls;
  }

  private createControls(doc: Document): HTMLElement[] {
    const controls: ImageControl[] = [
      { className: "zoom-in", label: "Zoom in", text: "+", keys: "+", shortcut: "+", run: () => this.zoomBy(IMAGE_ZOOM_STEP) },
      { className: "zoom-out", label: "Zoom out", text: "\u2212", keys: "-", shortcut: "-", run: () => this.zoomBy(1 / IMAGE_ZOOM_STEP) },
      { className: "zoom-reset", label: "Fit to screen", text: FIT_ICON, keys: "0", shortcut: "0", run: () => this.resetView() },
      { className: "rotate-left", label: "Rotate left", text: "\u21BA", keys: "L", shortcut: "l", run: () => this.rotateBy(-90) },
      { className: "rotate-right", label: "Rotate right", text: "\u21BB", keys: "R", shortcut: "r", run: () => this.rotateBy(90) }
    ];
    return controls.map(({ className, label, text, keys, shortcut, run }) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.className = `image-control image-${className}`;
      if (text === FIT_ICON) button.append(fitIcon(doc));
      else button.textContent = text;
      button.setAttribute("aria-label", label);
      button.setAttribute("aria-keyshortcuts", shortcut);
      button.title = `${label} (${keys})`;
      button.addEventListener("click", run);
      return button;
    });
  }

  private renderView(): void {
    if (!this.image) return;
    this.image.style.transform = `translate3d(${this.view.x}px, ${this.view.y}px, 0) rotate(${this.rotation}deg) scale(${this.view.scale})`;
  }
}
