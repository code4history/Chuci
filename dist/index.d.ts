export declare class CcSwiper extends ChuciElement {
    private static activeViewerOwner;
    private static readonly handledViewerCloseEvents;
    private currentIndex;
    private timer?;
    private observer?;
    private drag?;
    private dragFrame?;
    private readonly panelPositions;
    private transitionEnd?;
    private width;
    private pointerHandlers?;
    private slidesObserver?;
    private observedSlides;
    private viewerOpen;
    private viewerIndex;
    private readonly thumbnailQueue;
    private readonly thumbnailSources;
    private readonly pendingThumbnails;
    private readonly thumbnailTargets;
    /** Autoplay stopped by the pause button (until the play button is pressed). */
    private autoplayStoppedByUser;
    /** タップした（動かさずに離した）スライド。続く click で開く */
    private pendingTapIndex?;
    private hovered;
    private focused;
    static get observedAttributes(): string[];
    /** `auto-thumbnail="false"` turns off cached and generated thumbnails. */
    get autoThumbnail(): boolean;
    get hasThumb(): boolean;
    get autoplay(): boolean;
    get items(): MediaItem[];
    get slides(): Element[];
    get index(): number;
    get loop(): boolean;
    protected viewerTagName(): string;
    protected setThumbnailSource(index: number, src: string, slide?: Element, key?: string): void;
    protected render(): void;
    private cleanup;
    disconnectedCallback(): void;
    private buildSlides;
    private resetThumbnailSources;
    private releaseThumbnailSources;
    private revokeThumbnailUrl;
    private requestThumbnails;
    private bindEvents;
    private onKeyDown;
    private onViewerIndexChange;
    private onViewerClose;
    private onPointerDown;
    private onPointerMove;
    private cancelDragFrame;
    private onPointerUp;
    private beyondTapSlop;
    private onViewportClick;
    private displayDragPx;
    private observeSlides;
    private observeSize;
    private updateLayout;
    private readPanelPositions;
    private dragStartPositions;
    private drawDrag;
    private setPanelPosition;
    private updateChrome;
    private updateAutoplayControl;
    private cancelTransitionEnd;
    private moveTo;
    private step;
    private selectSlide;
    goTo(index: number, opts?: {
        animate?: boolean;
    }): void;
    pauseAutoplay(): void;
    resumeAutoplay(): void;
    private startAutoplay;
    openViewer(index: number): Promise<void>;
}

export declare class CcSwiperSlide extends ChuciElement {
    static get observedAttributes(): string[];
    get thumbnailUrl(): string;
    get imageUrl(): string;
    get imageType(): string;
    get caption(): string;
    protected render(): void;
}

export declare class CcViewer extends ChuciElement {
    private items;
    private currentIndex;
    private loop;
    private activeMount?;
    private barVisibility?;
    private gestures?;
    private debugTimer?;
    private previousFocus?;
    private scrollLocked;
    /** `?` キーで説明を開く前のフォーカス（Esc で説明を閉じたらそこへ戻す） */
    private helpReturnFocus?;
    private pendingControlFocus?;
    private captionThreshold;
    get index(): number;
    open(items: MediaItemInput[], index?: number, opts?: {
        loop?: boolean;
    }): void;
    close(): void;
    /**
     * Keep the page behind the modal viewer from scrolling (wheel, PageDown, Space, ...).
     * The page's own values are saved by the first viewer to open and restored by the last to close.
     */
    private lockScroll;
    private unlockScroll;
    /**
     * 帯（キャプションと点）の中にキーボードのフォーカス（:focus-visible）があるか、説明を
     * 開いている間は帯を隠さない。マウスやタッチで点を押しただけなら、ふだんどおり隠す
     */
    private readonly barHeld;
    private tabbables;
    /** Keep Tab and Shift+Tab inside the viewer while it is open. */
    private trapTab;
    /** Bring focus back if it escapes the modal viewer (e.g. leaving an embedded iframe). */
    private readonly onFocusIn;
    private setHelpOpen;
    /** Esc で説明を閉じ、開く前のフォーカスへ戻す（なければ「?」へ） */
    private closeHelpRestoringFocus;
    /** 画面の幅が変わったら、点と「n / N」の切り替えをやり直す */
    private readonly onResize;
    private renderCaption;
    /** 今のメディアで使える操作だけを、1 行 1 項目のリストで出す */
    private renderHelp;
    disconnectedCallback(): void;
    protected firstUpdated(): void;
    protected render(): void;
    private readonly onKeyDown;
    private step;
    private goTo;
    /** 中のフォーカスを失う前に、ビューアの描画面（.content）へ逃がす。BODY へ落とさない */
    private rescueFocus;
    private restoreControlFocus;
    private readonly setBarVisible;
    private showItem;
    private mountRenderer;
    private reportRendererError;
    private refreshDebug;
    private clearRenderer;
}

/**
 * Base class for Chuci web components without Lit dependency
 */
export declare abstract class ChuciElement extends HTMLElement {
    private _shadowRoot;
    private _connected;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void;
    protected firstUpdated(): void;
    protected abstract render(): void;
    protected html(strings: TemplateStringsArray, ...values: any[]): string;
    protected css(strings: TemplateStringsArray, ...values: any[]): string;
    protected updateShadowRoot(content: string): void;
    protected query<T extends HTMLElement>(selector: string): T | null;
    protected queryAll<T extends HTMLElement>(selector: string): NodeListOf<T>;
    protected dispatch(eventName: string, detail?: any): void;
}

export declare function escapeCssUrl(value: string): string;

export declare interface GenerateOptions {
    maxSize?: number;
    signal?: AbortSignal;
}

/** Generate a thumbnail with the same initial scene setup used by the viewer. */
export declare function generateThumbnail(item: MediaItemInput, opts?: GenerateOptions): Promise<Blob>;

export declare interface MediaItem {
    url: string;
    type: MediaType;
    thumbnailUrl: string;
    caption: string;
    materialUrl?: string;
    cameraPosition?: string;
    cameraTarget?: string;
    showTexture?: boolean;
    fitToContainer: boolean;
    debugMode: boolean;
}

/**
 * `cc-viewer.open` と `generateThumbnail` に渡せる形。`url` と `type` のほかは省いてよい。
 * 省いた項目は `normalizeMediaItem` が既定値（空文字・false）で埋める。
 */
export declare type MediaItemInput = Pick<MediaItem, 'url' | 'type'> & Partial<Omit<MediaItem, 'url' | 'type'>>;

/**
 * メディア項目の型と、スライド要素からの読み取り。
 *
 * 読む属性は既存のスライドのものだけ（global-constraints）：
 * image-url / image-type / thumbnail-url / caption / material-url /
 * camera-position / camera-target / show-texture / fit-to-container / debug-mode
 */
export declare type MediaType = 'image' | 'panorama' | 'youtube' | 'video' | '3dmodel' | 'gaussian';

/** 省略のある入力を、既定値で埋めた MediaItem にする。未知の type は image に落とす */
export declare function normalizeMediaItem(input: MediaItemInput): MediaItem;

/**
 * スライド要素からメディア項目を読み取る。
 *
 * - `image-type` は既知の 6 種類以外を `image` に落とす（今と同じ）。
 * - `fit-to-container` と `debug-mode` は属性の有無で判定する（値が空文字でも true）。
 * - `show-texture` は属性がなければ undefined、値が 'true' のときだけ true、それ以外は false
 *   （1.0.3 と同じ解釈）。
 * - 任意項目（material-url / camera-position / camera-target）は属性がなければ undefined。
 */
export declare function readMediaItem(el: Element): MediaItem;

export declare const THUMBNAIL_GENERATOR_VERSION = 4;

export { }


declare global {
    interface HTMLElementTagNameMap {
        "cc-swiper": CcSwiper;
    }
}


declare global {
    interface HTMLElementTagNameMap {
        "cc-viewer": CcViewer;
    }
}


declare global {
    interface HTMLElementTagNameMap {
        'cc-swiper-slide': CcSwiperSlide;
    }
}
