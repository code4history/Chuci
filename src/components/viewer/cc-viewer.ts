import { BarVisibility } from "@/core/bar-visibility";
import { normalizeIndex, stepIndex } from "@/core/carousel-math";
import {
  captionBarModel,
  captionBarStyles,
  counterThreshold,
  renderCaptionBar
} from "@/core/caption-bar";
import { CONTROLS_HINT, HELP_TEXT } from "@/core/feel";
import { GestureInterpreter } from "@/core/gesture";
import {
  normalizeMediaItem,
  type MediaItem,
  type MediaItemInput
} from "@/core/media-item";
import { ChuciElement } from "@/utils/base-element";
import { createRenderer } from "./renderers/registry";
import type { MediaRenderer } from "./renderers/types";

const DEBUG_REFRESH_MS = 250;
const ZOOM_KEY_STEP = 1.25;
const TABBABLE =
  'button, [href], iframe, video[controls], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Follow open shadow roots down to the element that really has focus. */
function deepActiveElement(doc: Document): Element | null {
  let active: Element | null = doc.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

interface ActiveMount {
  host: HTMLElement;
  controller: AbortController;
  renderer?: MediaRenderer;
}

/** 開いているビューアの数と、最初に開いたときのページの overflow（複数のビューアで共有する） */
const scrollLock = { count: 0, html: "", body: "" };

export class CcViewer extends ChuciElement {
  private items: MediaItem[] = [];
  private currentIndex = 0;
  private loop = false;
  private activeMount?: ActiveMount;
  private barVisibility?: BarVisibility;
  private gestures?: GestureInterpreter;
  private debugTimer?: ReturnType<typeof setInterval>;
  private previousFocus?: HTMLElement;
  private scrollLocked = false;
  /** `?` キーで説明を開く前のフォーカス（Esc で説明を閉じたらそこへ戻す） */
  private helpReturnFocus?: HTMLElement;
  private pendingControlFocus?: string;
  private captionThreshold = 0;

  get index(): number {
    return this.currentIndex;
  }

  open(items: MediaItemInput[], index = 0, opts?: { loop?: boolean }): void {
    if (!Array.isArray(items)) {
      throw new TypeError(
        "cc-viewer.open(items, index, opts) expects an array of media items. " +
          "The 1.x form open(url, type, attributes) was removed in 2.0; " +
          'see "Migrating to 2.0" in the @c4h/chuci API documentation.'
      );
    }
    if (items.length === 0) {
      this.close();
      return;
    }

    this.render();
    const backdrop = this.query(".backdrop")!;
    const opening = !this.activeMount;
    if (opening) {
      const focused = deepActiveElement(this.ownerDocument);
      if (focused instanceof HTMLElement) this.previousFocus = focused;
      this.gestures = new GestureInterpreter(
        this.query(".content")!,
        (gesture) => {
          if (gesture.kind === "tap") this.barVisibility?.poked();
        },
        { observeOnly: true }
      );
      this.ownerDocument.defaultView?.addEventListener(
        "keydown",
        this.onKeyDown,
        true
      );
      this.ownerDocument.addEventListener("focusin", this.onFocusIn, true);
      this.ownerDocument.defaultView?.addEventListener("resize", this.onResize);
      this.lockScroll();
      backdrop.hidden = false;
    }

    this.items = items.map(normalizeMediaItem);
    this.loop = opts?.loop ?? false;
    this.showItem(
      normalizeIndex(
        Number.isFinite(index) ? Math.trunc(index) : 0,
        items.length,
        this.loop
      )
    );
    if (opening) this.query(".nav-close")!.focus();
  }

  close(): void {
    if (!this.activeMount) return;

    this.gestures?.dispose();
    this.gestures = undefined;
    this.ownerDocument.defaultView?.removeEventListener(
      "keydown",
      this.onKeyDown,
      true
    );
    this.ownerDocument.removeEventListener("focusin", this.onFocusIn, true);
    this.ownerDocument.defaultView?.removeEventListener("resize", this.onResize);
    this.clearRenderer();
    this.items = [];
    this.query(".backdrop")!.hidden = true;
    this.query(".caption")!.replaceChildren();
    this.setHelpOpen(false);
    this.unlockScroll();

    const previousFocus = this.previousFocus;
    this.previousFocus = undefined;
    if (previousFocus?.isConnected) previousFocus.focus();
    this.dispatch("cc-viewer-close");
  }

  /**
   * Keep the page behind the modal viewer from scrolling (wheel, PageDown, Space, ...).
   * The page's own values are saved by the first viewer to open and restored by the last to close.
   */
  private lockScroll(): void {
    if (this.scrollLocked) return;
    this.scrollLocked = true;
    const { documentElement: html, body } = this.ownerDocument;
    if (scrollLock.count++ === 0) {
      scrollLock.html = html.style.overflow;
      scrollLock.body = body?.style.overflow ?? "";
    }
    html.style.overflow = "hidden";
    if (body) body.style.overflow = "hidden";
  }

  private unlockScroll(): void {
    if (!this.scrollLocked) return;
    this.scrollLocked = false;
    if (--scrollLock.count > 0) return;
    scrollLock.count = 0;
    const { documentElement: html, body } = this.ownerDocument;
    html.style.overflow = scrollLock.html;
    if (body) body.style.overflow = scrollLock.body;
  }

  /**
   * 帯（キャプションと点）の中にキーボードのフォーカス（:focus-visible）があるか、説明を
   * 開いている間は帯を隠さない。マウスやタッチで点を押しただけなら、ふだんどおり隠す
   */
  private readonly barHeld = (): boolean => {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement && active.closest(".caption")) {
      try {
        if (active.matches(":focus-visible")) return true;
      } catch {
        return true;
      }
    }
    return this.query(".help-panel")?.hidden === false;
  };

  private tabbables(): HTMLElement[] {
    return Array.from(this.queryAll<HTMLElement>(TABBABLE)).filter(
      (el) =>
        !el.closest("[hidden]") &&
        !(el as HTMLButtonElement).disabled
    );
  }

  /** Keep Tab and Shift+Tab inside the viewer while it is open. */
  private trapTab(event: KeyboardEvent): void {
    const items = this.tabbables();
    const active = this.shadowRoot?.activeElement as HTMLElement | null;
    const at = active ? items.indexOf(active) : -1;
    const last = items.length - 1;
    let next: HTMLElement | undefined;
    if (items.length === 0) next = undefined;
    else if (event.shiftKey && at <= 0) next = items[last];
    else if (!event.shiftKey && (at === -1 || at === last)) next = items[0];
    else return;
    event.preventDefault();
    next?.focus();
  }

  /** Bring focus back if it escapes the modal viewer (e.g. leaving an embedded iframe). */
  private readonly onFocusIn = (event: FocusEvent): void => {
    const target = event.target as Node | null;
    if (target === this) {
      // フォーカスが動いたら帯を出し直す（帯の点へ Tab で入れるように）
      this.barVisibility?.poked();
      return;
    }
    if (!target || this.contains(target)) return;
    // 別の cc-viewer（もう一つのモーダル）とフォーカスを奪い合わない
    if (target instanceof CcViewer) return;
    this.query<HTMLElement>(".nav-close")?.focus();
  };

  private setHelpOpen(open: boolean): void {
    const button = this.query<HTMLButtonElement>(".nav-help");
    const panel = this.query<HTMLElement>(".help-panel");
    if (!button || !panel) return;
    if (open && panel.hidden) {
      const active = this.shadowRoot?.activeElement;
      this.helpReturnFocus = active instanceof HTMLElement ? active : undefined;
    }
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (open) this.renderHelp();
    else panel.replaceChildren();
  }

  /** Esc で説明を閉じ、開く前のフォーカスへ戻す（なければ「?」へ） */
  private closeHelpRestoringFocus(): void {
    const back = this.helpReturnFocus;
    this.helpReturnFocus = undefined;
    this.setHelpOpen(false);
    if (back?.isConnected && !back.closest("[hidden]")) back.focus();
    else this.query<HTMLElement>(".nav-help")?.focus();
  }

  /** 画面の幅が変わったら、点と「n / N」の切り替えをやり直す */
  private readonly onResize = (): void => {
    if (!this.activeMount) return;
    const width = this.ownerDocument.defaultView?.innerWidth ?? 0;
    if (counterThreshold(width) !== this.captionThreshold) this.renderCaption();
  };

  private renderCaption(): void {
    const item = this.items[this.currentIndex];
    if (!item) return;
    const count = this.items.length;
    const width = this.ownerDocument.defaultView?.innerWidth ?? 0;
    this.captionThreshold = counterThreshold(width);
    const caption = this.query(".caption")!;
    const active = this.shadowRoot?.activeElement;
    const hadFocus = active instanceof HTMLElement && caption.contains(active);
    renderCaptionBar(
      caption,
      captionBarModel(count, item.caption, false, this.captionThreshold),
      this.currentIndex,
      count,
      (i) => this.goTo(i),
      "viewer"
    );
    // 点は同じ番号の点へ renderCaptionBar が戻す。点が「n / N」に替わったらその欄へ、無ければ描画面へ
    const now = this.shadowRoot?.activeElement;
    if (hadFocus && !(now instanceof HTMLElement && caption.contains(now))) {
      const counter = caption.querySelector<HTMLElement>(".cc-bar-counter");
      (counter ?? this.query<HTMLElement>(".content"))?.focus({ preventScroll: true });
    }
  }

  /** 今のメディアで使える操作だけを、1 行 1 項目のリストで出す */
  private renderHelp(): void {
    const panel = this.query<HTMLElement>(".help-panel");
    if (!panel || panel.hidden) return;
    const lang = this.ownerDocument.defaultView?.navigator.language ?? "";
    const text = lang.startsWith("ja") ? HELP_TEXT.ja : HELP_TEXT.en;
    const item = this.items[this.currentIndex];
    const renderer = this.activeMount?.renderer;
    const reset =
      item?.type === "image"
        ? text.resetKeysImage
        : item?.type === "panorama"
          ? text.resetKeysPanorama
          : text.resetKeys3d;
    const pointer =
      item?.type === "image"
        ? text.pointerImage
        : item?.type === "panorama"
          ? text.pointerPanorama
          : item?.type === "3dmodel" || item?.type === "gaussian"
            ? text.pointer3d
            : [];
    const lines: readonly string[] = [
      ...pointer,
      ...text.keys,
      ...(renderer?.zoomBy ? text.zoomKeys : []),
      ...(renderer?.resetView ? reset : []),
      ...(renderer?.rotateBy ? text.rotateKeys : [])
    ];
    const list = this.ownerDocument.createElement("ul");
    for (const line of lines) {
      const row = this.ownerDocument.createElement("li");
      row.textContent = line;
      list.append(row);
    }
    panel.replaceChildren(list);
  }

  disconnectedCallback(): void {
    this.close();
    super.disconnectedCallback();
  }

  protected firstUpdated(): void {
    this.dispatch("load");
  }

  protected render(): void {
    if (this.query(".backdrop")) return;
    this.updateShadowRoot(`
      <style>
        .backdrop {
          position: fixed;
          inset: 0;
          background: #000;
          color: #fff;
          z-index: var(--cc-viewer-z-index, 1000);
        }
        .viewport {
          position: absolute;
          inset: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
            env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
          isolation: isolate;
        }
        .content, .renderer-host {
          position: absolute;
          inset: 0;
          overflow: hidden;
        }
        .content { z-index: 0; }
        .renderer-host {
          display: grid;
          place-items: center;
        }
        .caption, .nav-button, .top-area {
          position: absolute;
          z-index: 2;
        }
        .caption {
          bottom: 0;
          left: 0;
          right: 0;
          padding: 8px 12px;
          max-height: 30vh;
          overflow: auto;
          background: rgba(0, 0, 0, .75);
        }
        .reserve-bottom-bar {
          display: grid;
          grid-template-rows: minmax(0, 1fr) auto;
        }
        .reserve-bottom-bar .content {
          position: relative;
          inset: auto;
          grid-row: 1;
        }
        .reserve-bottom-bar .caption {
          position: static;
          grid-row: 2;
        }
        /* 帯を確保するときは、前後ボタンを帯を除いた描画領域の中央に置く（再生ボタンと重ねない） */
        .reserve-bottom-bar .nav-prev,
        .reserve-bottom-bar .nav-next {
          grid-row: 1 / 2;
          grid-column: 1 / 2;
        }
        .nav-button {
          display: grid;
          place-items: center;
          min-width: 44px;
          min-height: 44px;
          padding: 0 8px;
          border: 1px solid rgba(255, 255, 255, .45);
          border-radius: 4px;
          color: inherit;
          background: rgba(0, 0, 0, .75);
          font: 26px/1 sans-serif;
          cursor: pointer;
        }
        .bar-hidden .nav-button { opacity: .6; }
        .nav-button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; opacity: 1; }
        .content:focus { outline: none; }
        /* 上の帯：右寄せのボタン列（狭い幅では折り返す）と、その下に説明・デバッグ欄を積む */
        .top-area {
          top: 12px;
          left: 12px;
          right: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 8px;
          pointer-events: none;
          /* 開いた説明が前後ボタンの下に潜らないよう、上の帯を前面に置く */
          z-index: 3;
        }
        .toolbar, .media-controls {
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-end;
          gap: 8px;
        }
        .toolbar > *, .help-panel { pointer-events: auto; }
        .toolbar .nav-button { position: static; }
        .nav-prev, .nav-next { top: 50%; transform: translateY(-50%); }
        .nav-prev { left: 12px; }
        .nav-next { right: 12px; }
        .media-controls > .nav-button { font: 20px/1 sans-serif; }
        /* 説明は「?」の真下に右寄せで出す。左右の 52px（前後ボタンの列）には入れず、前後ボタンを塞がない */
        .help-panel {
          align-self: flex-end;
          margin: 0 52px;
          max-width: calc(100% - 104px);
        }
        .debug-panel { align-self: flex-start; }
        .toolbar-end { display: flex; flex-wrap: nowrap; gap: 8px; }
        .help-panel ul { margin: 0; padding-left: 1.2em; }
        .help-panel {
          box-sizing: border-box;
          padding: 8px 12px;
          background: rgba(0, 0, 0, .85);
          border: 1px solid rgba(255, 255, 255, .45);
          border-radius: 4px;
          font: 14px/1.5 sans-serif;
        }
        .debug-panel {
          max-width: 100%;
          box-sizing: border-box;
          padding: 8px;
          background: rgba(0, 0, 0, .75);
          font: 12px/1.4 monospace;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          pointer-events: none;
        }
        .spinner, .viewer-error {
          position: absolute;
          top: 50%;
          left: 50%;
          z-index: 1;
          translate: -50% -50%;
          pointer-events: none;
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255, 255, 255, .35);
          border-top-color: #fff;
          border-radius: 50%;
          animation: cc-viewer-spin .8s linear infinite;
        }
        .viewer-error {
          max-width: 80%;
          padding: 8px 12px;
          background: rgba(0, 0, 0, .85);
          text-align: center;
          overflow-wrap: anywhere;
        }
        @keyframes cc-viewer-spin { to { transform: rotate(1turn); } }
        @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
        ${captionBarStyles}
        [hidden] { display: none; }
      </style>
      <div class="backdrop" role="dialog" aria-modal="true" aria-label="Media viewer" hidden>
        <div class="viewport">
          <div class="content" tabindex="-1"></div>
          <div class="spinner" role="status" aria-label="Loading" hidden></div>
          <div class="viewer-error" role="alert" hidden></div>
          <div class="top-area">
            <div class="toolbar">
              <div class="media-controls"></div>
              <div class="toolbar-end">
                <button class="nav-button nav-help" type="button" aria-label="Controls help" title="Controls help (?)" aria-keyshortcuts="?" aria-expanded="false" aria-controls="cc-viewer-help">?</button>
                <button class="nav-button nav-close" type="button" aria-label="Close" title="Close (Esc)" aria-keyshortcuts="Escape">×</button>
              </div>
            </div>
            <div class="help-panel" id="cc-viewer-help" role="note" hidden></div>
            <div class="debug-panel" hidden></div>
          </div>
          <button class="nav-button nav-prev" type="button" aria-label="Previous" title="Previous (←)" aria-keyshortcuts="ArrowLeft" hidden>‹</button>
          <button class="nav-button nav-next" type="button" aria-label="Next" title="Next (→)" aria-keyshortcuts="ArrowRight" hidden>›</button>
          <div class="caption" hidden></div>
        </div>
      </div>
    `);

    this.query(".nav-prev")!.addEventListener("click", () => this.step(-1));
    this.query(".nav-next")!.addEventListener("click", () => this.step(1));
    this.query(".nav-close")!.addEventListener("click", () => this.close());
    // 画像を押したりドラッグしたりしてもフォーカスを BODY に落とさず、ビューアの中に留める
    const content = this.query<HTMLElement>(".content")!;
    content.addEventListener("pointerdown", () => {
      const active = this.shadowRoot?.activeElement;
      if (!active || !content.contains(active)) content.focus({ preventScroll: true });
    });
    this.query(".nav-help")!.addEventListener("click", () =>
      this.setHelpOpen(this.query(".help-panel")!.hidden === true)
    );
    this.query(".backdrop")!.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && event.buttons === 0)
        this.barVisibility?.poked();
    });
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    // キー操作でも帯を出し直す（隠れた帯の点へ Tab で届くように、移動より先に出す）
    this.barVisibility?.poked();
    if (event.key === "Tab") {
      this.trapTab(event);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const renderer = this.activeMount?.renderer;
    switch (event.key) {
      case "ArrowLeft":
        this.step(-1);
        break;
      case "ArrowRight":
        this.step(1);
        break;
      case "Escape":
        // 説明を開いていれば、まず説明だけを閉じる
        if (this.query(".help-panel")!.hidden === false) this.closeHelpRestoringFocus();
        else this.close();
        break;
      case "?":
        this.setHelpOpen(this.query(".help-panel")!.hidden === true);
        break;
      case "+":
      case "=":
        if (!renderer?.zoomBy) return;
        renderer.zoomBy(ZOOM_KEY_STEP);
        break;
      case "-":
      case "_":
        if (!renderer?.zoomBy) return;
        renderer.zoomBy(1 / ZOOM_KEY_STEP);
        break;
      case "0":
        if (!renderer?.resetView) return;
        renderer.resetView();
        break;
      case "r":
      case "R":
      case "l":
      case "L":
        if (!renderer?.rotateBy) return;
        renderer.rotateBy(event.key.toLowerCase() === "r" ? 90 : -90);
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  };

  private step(delta: -1 | 1): void {
    this.goTo(stepIndex(this.index, delta, this.items.length, this.loop));
  }

  private goTo(index: number): void {
    if (!this.activeMount || index === this.index) return;
    this.showItem(index);
    this.dispatch("cc-viewer-index-change", { index });
  }

  /** 中のフォーカスを失う前に、ビューアの描画面（.content）へ逃がす。BODY へ落とさない */
  private rescueFocus(region: HTMLElement): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement && region.contains(active))
      this.query<HTMLElement>(".content")?.focus({ preventScroll: true });
  }

  private restoreControlFocus(controls: HTMLElement[]): void {
    const wanted = this.pendingControlFocus;
    this.pendingControlFocus = undefined;
    if (!wanted || this.shadowRoot?.activeElement !== this.query(".content")) return;
    controls.find((control) => control.className === wanted)?.focus({ preventScroll: true });
  }

  private readonly setBarVisible = (visible: boolean): void => {
    const caption = this.query(".caption")!;
    if (!visible) this.rescueFocus(caption);
    caption.hidden = !visible || !caption.firstElementChild;
    this.query(".backdrop")!.classList.toggle("bar-hidden", !visible);
  };

  private showItem(index: number): void {
    // 画像の操作ボタンにフォーカスがあれば、作り直した後に同じ種類のボタンへ戻す
    const controls = this.query<HTMLElement>(".media-controls")!;
    const active = this.shadowRoot?.activeElement;
    this.pendingControlFocus =
      active instanceof HTMLElement && controls.contains(active) ? active.className : undefined;
    this.rescueFocus(controls);
    this.clearRenderer();
    this.currentIndex = index;
    const item = this.items[index];
    const count = this.items.length;
    this.renderCaption();
    this.setBarVisible(true);
    this.query(".nav-prev")!.hidden = count <= 1 || (!this.loop && index === 0);
    this.query(".nav-next")!.hidden =
      count <= 1 || (!this.loop && index === count - 1);

    const host = this.ownerDocument.createElement("div");
    host.className = "renderer-host";
    this.query(".content")!.append(host);

    const mount = { host, controller: new AbortController() };
    this.activeMount = mount;
    this.query(".spinner")!.hidden = false;
    if (item.debugMode) {
      this.refreshDebug(mount);
      this.debugTimer = setInterval(
        () => this.refreshDebug(mount),
        DEBUG_REFRESH_MS
      );
    }
    void this.mountRenderer(mount, item);
    this.renderHelp();
  }

  private async mountRenderer(
    mount: ActiveMount,
    item: MediaItem
  ): Promise<void> {
    try {
      const renderer = await createRenderer(item.type);
      if (this.activeMount !== mount) {
        renderer.unmount();
        return;
      }
      mount.renderer = renderer;
      // 描画部ができたら、使える操作（0 の行など）で説明を描き直す
      this.renderHelp();
      if (renderer.reservesBottomBar) {
        this.query(".viewport")!.classList.add("reserve-bottom-bar");
      } else {
        this.barVisibility = new BarVisibility(
          this.setBarVisible,
          undefined,
          undefined,
          this.barHeld
        );
        this.barVisibility.shown();
      }
      await renderer.mount(mount.host, item, {
        signal: mount.controller.signal,
        reportInteraction: () => {
          if (this.activeMount === mount) this.barVisibility?.interacted();
        },
        reportError: (error) => this.reportRendererError(mount, error),
        requestDebugRefresh: () => {
          if (item.debugMode && this.activeMount === mount)
            this.refreshDebug(mount);
        }
      });
      if (this.activeMount !== mount) return;

      const controls = renderer.mediaControls?.() ?? [];
      for (const control of controls) control.classList.add("nav-button");
      this.query(".media-controls")!.replaceChildren(...controls);
      this.restoreControlFocus(controls);
      this.renderHelp();
      if (item.debugMode) this.refreshDebug(mount);
    } catch (error) {
      this.reportRendererError(mount, error);
    } finally {
      if (this.activeMount === mount) this.query(".spinner")!.hidden = true;
    }
  }

  private reportRendererError(mount: ActiveMount, error: unknown): void {
    if (this.activeMount !== mount) return;
    const message = this.query(".viewer-error")!;
    message.textContent = error instanceof Error ? error.message : String(error);
    message.hidden = false;
  }

  private refreshDebug(mount: ActiveMount): void {
    const panel = this.query(".debug-panel")!;
    const entries = mount.renderer?.debugEntries?.() ?? [];
    const lang = this.ownerDocument.defaultView?.navigator.language ?? "";
    const hint = lang.startsWith("ja") ? CONTROLS_HINT.ja : CONTROLS_HINT.en;
    const lines = entries.map(({ label, value }) => `${label}: ${value}`);
    panel.replaceChildren(
      ...[...lines, hint].map((line) => {
        const row = this.ownerDocument.createElement("div");
        row.textContent = line;
        return row;
      })
    );
    panel.hidden = false;
  }

  private clearRenderer(): void {
    const mount = this.activeMount;
    this.activeMount = undefined;
    this.barVisibility?.dispose();
    this.barVisibility = undefined;
    this.query(".viewport")!.classList.remove("reserve-bottom-bar");
    if (mount) {
      mount.controller.abort();
      mount.renderer?.unmount();
      mount.host.remove();
    }

    clearInterval(this.debugTimer);
    this.debugTimer = undefined;
    const panel = this.query(".debug-panel")!;
    panel.hidden = true;
    panel.replaceChildren();
    this.query(".media-controls")!.replaceChildren();
    this.query(".spinner")!.hidden = true;
    const error = this.query(".viewer-error")!;
    error.hidden = true;
    error.textContent = "";
  }
}

if (!customElements.get("cc-viewer")) {
  customElements.define("cc-viewer", CcViewer);
}

declare global {
  interface HTMLElementTagNameMap {
    "cc-viewer": CcViewer;
  }
}
