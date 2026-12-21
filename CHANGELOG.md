# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

2.0.0 として公開する予定の変更です。1.x からの移行の手順は [docs/api/chuci.ja.md](docs/api/chuci.ja.md#20-への移行) を参照してください。

Changes planned for release as 2.0.0. For upgrading from 1.x, see [docs/api/chuci.md](docs/api/chuci.md#migrating-to-20).

### 日本語

#### 2.0 の破壊的変更
- メディア別の `cc-viewer-base`・`cc-viewer-image`・`cc-viewer-panorama`・`cc-viewer-youtube`・`cc-viewer-video`・`cc-viewer-3dmodel`・`cc-viewer-gaussian` 要素を削除し、全メディアで `cc-viewer` に統一した。
- `cc-viewer.open(url, type, attributes)` を `open(items, index, { loop })` に変更した。`setSwiper`・`setCurrentSlideIndex` と、基盤の Swiper を返す `cc-swiper.slider` を削除した。`cc-swiper.openViewer` は `openViewer(index)` となり、スライド変更イベントは `slidechange` から `cc-swiper-index-change`（`detail.index`）へ変わった。ビューアの連携には `cc-viewer-index-change`・`cc-viewer-close` を使う。
- カルーセルと画像・360 度ビューアを自前の実装へ替え、Gaussian の描画を Spark へ移した。これに伴い Swiper・viewer.js・gsplat と A-Frame の CDN 読み込みをなくし、`@sparkjsdev/spark` を追加した。three.js は引き続き使う。
- スライダーの置き換えにより、スライドの移動の時間、指に追従する動き、ページ表示の点の見た目は 1.x（Swiper）のときとは変わりうる。`swiper` パッケージへの依存は無くなった（1.x は Swiper 12 の Navigation・Pagination・Autoplay・Thumbs を使っていた）。
- `youtube` 種別は YouTube の動画だけを表示する。以前は YouTube と判定できない HTTPS ページもそのまま枠に表示していた。
- メディア別ビューアが出していたイベント `close`・`navigate-prev`・`navigate-next` は出なくなった。閉じたことは `cc-viewer-close`、前後の移動は `cc-viewer-index-change`（`detail.index`）で受ける。
- CSS 変数 `--cc-viewer-z-index-each` と、Swiper の `--swiper-*`（`--swiper-theme-color`・`--swiper-navigation-color`・`--swiper-navigation-size` など）は読まなくなった。ビューアの重なり順は `--cc-viewer-z-index`、スライダーの色は `--cc-slider-theme-color`・`--cc-slider-navigation-color` で指定する。
- スライダーの背景を白から黒（`#000`）に変えた（ビューアと揃え、縦横比の合わない画像の余白を黒にする）。白に戻すには新しい CSS 変数 `--cc-slider-background` に `white` を指定する。
- `thumbnail-url` を省いたスライドは、サムネイルを自動で作る（元メディアを fetch し、IndexedDB の `chuci-thumbnails` に最大 50 MB 保存。YouTube は `i.ytimg.com` から取得）。1.x はサムネイル画像を表示しなかった。止めるには `cc-swiper` に `auto-thumbnail="false"` を付ける（種類のアイコンを表示する）。
- `cc-swiper` は、部品の中の `pointerdown`・`pointermove`・`pointerup`・`pointercancel` を外へ伝えない（地図のポップアップの中でスワイプしても地図が動かないように）。スライドの上の `wheel` も伝えない。`click` とキー操作は伝わるので、外側の委譲リスナーはそのまま使える。
- 公開していた型・クラス `CcViewerBase`・`CcViewerImage`・`CcViewerPanorama`・`CcViewerYoutube`・`CcViewerVideo`・`CcViewer3DModel`・`CcViewerGaussian` を削除した。新たに `MediaItem`・`MediaItemInput`・`MediaType`・`GenerateOptions` を公開する。
- UMD の大きさが約 0.90 MB から約 3.3 MB になった（three.js と Spark を内包）。パノラマの表示には WebGL 2 が要る。three.js と Spark は `dist/` に内包するので、`dependencies` から外した（利用側で入れる必要はない）。
- `cc-swiper` は、利用側が付けていなければ `tabindex="0"`・`role="region"`・`aria-roledescription="carousel"`・`aria-label` を自分に付ける。利用側が付けた値は上書きしない。
- `cc-viewer.open` に 1.x の形（文字列の URL）を渡すと `TypeError` を投げる。

#### 2.0 の追加
- 元メディアからサムネイルを生成する `generateThumbnail` API を追加。`thumbnail-url` がないスライドでは IndexedDB の保存済みサムネイルを使い、なければ裏で 1 件ずつ生成する。ブラウザ上の作成ツールからも同じ API を呼べる。
- 画像ビューアに拡大・縮小・画面に合わせる・左右回転のボタン（44px）と、キー操作（`+` `-` `0` `L` `R`）を追加（1.x の viewer.js にあった操作）。ビューアに操作の説明を出す「?」ボタンを追加（キー `?`。今のメディアで使える操作だけを一覧で出し、Esc でまず説明を閉じる）。操作のボタンは右上の 1 列にまとめ、狭い画面では折り返す。拡大も移動もしていない状態で回すと全体が収まるよう合わせ直し、拡大や移動をしてから回すと画面の中心にある画像の点と見かけの大きさを保つ。帯が隠れたりボタン・点が作り直されたりしても、フォーカスはページへ落とさない。説明は「?」の下に出し、ポインタの操作もメディアごとに出し分ける。
- キーボードだけで使えるようにした。フォーカスした `cc-swiper` や今のスライドで Enter・Space を押すとビューアが開き、スライド・サムネイルは Tab で辿れる。今のスライドは読み上げで知らせる（自動送り中は知らせない）。
- ビューアをモーダルにした（`aria-modal="true"`、Tab・Shift+Tab は中で循環、開いている間は裏のページがスクロールしない、閉じると開いた元へフォーカスを戻す）。
- 自動送りは、マウスのポインタが上にある間・キーボードのフォーカス（`:focus-visible`）が中にある間・OS で「視差効果を減らす」設定のときは止まる。止める・再開するボタンを左下に出す。
- `cc-viewer.open` と `generateThumbnail` は `url` と `type` だけの項目も受け取る（`MediaItemInput`。足りない項目は既定値で埋める）。

#### 2.0 の修正
- `dist/index.d.ts` の `declare global` の並びが build ごとに変わっていたのを、並びが一定になるようにした（公開される型の意味は変わらない）。
- 送り操作で現在の描画位置からスライドを動かし、画面外のスライドの回り込みを描画しないよう修正。0〜1 枚では前後ボタンを隠し、黒い帯の非選択の点を見やすくした。
- スライダーを外したときに不要なサムネイル生成を中止し、応答が止まった生成は期限後に次へ進めるよう修正。Gaussian のサムネイルの構図を出力解像度から分離した。
- Gaussian で `camera-position`・`camera-target` を読むだけでカメラへ適用していなかった問題を修正。
- 3D メッシュで `show-texture` が開くたびに初期値へ戻っていた問題と、`fit-to-container` が表示へ反映されなかった問題を修正。`show-texture` の値の読み方は 1.0.3 と同じ（属性がない・`"true"` なら表示、それ以外は非表示）。
- 動画の `fit-to-container` を 1.0.3 と同じく効くようにした（あれば枠いっぱいまで拡大、なければ元の解像度より大きくしない）。
- キャプション帯の点を押してもフォーカスが失われないようにし、当たり判定を 24px 四方に広げた。ビューアのボタンは帯が消えても不透明度 0.6 までしか薄くしない。帯の中にキーボードのフォーカスがある間は帯を隠さず、キー操作やフォーカスの移動で帯を出し直す。幅 480px 未満では 5 件以上で点の代わりに `n / N` を出し、幅が変わったら切り替え直す。
- YouTube の iframe に `referrerpolicy="strict-origin-when-cross-origin"` と `allow` を付けた。
- タッチでスライドを叩いて開いた直後に、指の下にあるビューアのボタン（閉じる・「?」）が押されていた問題を修正（ビューアは pointerup ではなく続く click で開く）。縦になぞっただけでもビューアが開いていた問題を修正（縦横どちらかで 8px を超えて動いたら開かない）。
- スライダーの 1 行のキャプションは、省略された全文を `title` で読めるようにした。画像ビューアの「画面に合わせる」ボタンは、倍率と取り違えないよう、枠の中へ向かう矢印の図にした。

### English

#### 2.0 breaking changes
- Removed the media-specific `cc-viewer-base`, `cc-viewer-image`, `cc-viewer-panorama`, `cc-viewer-youtube`, `cc-viewer-video`, `cc-viewer-3dmodel`, and `cc-viewer-gaussian` elements. All media now use `cc-viewer`.
- Replaced `cc-viewer.open(url, type, attributes)` with `open(items, index, { loop })`. Removed `setSwiper`, `setCurrentSlideIndex`, and `cc-swiper.slider`, which exposed the underlying Swiper instance. `cc-swiper.openViewer` is now `openViewer(index)`, and the slide-change event is `cc-swiper-index-change` (`detail.index`) instead of `slidechange`. Use `cc-viewer-index-change` and `cc-viewer-close` for viewer integration.
- Replaced the carousel and image/panorama viewers with Chuci's own implementations and moved Gaussian rendering to Spark. Removed Swiper, viewer.js, gsplat, and the A-Frame CDN dependency; added `@sparkjsdev/spark`. three.js remains in use.
- With the carousel replacement, slide movement timing, how a slide follows the finger, and the look of the pagination dots may differ from 1.x (Swiper). The `swiper` package dependency is gone (1.x used Swiper 12 for Navigation, Pagination, Autoplay, and Thumbs).
- The `youtube` type now displays YouTube videos only. Previously it embedded other HTTPS pages directly in the frame.
- The `close`, `navigate-prev`, and `navigate-next` events of the media-specific viewers are no longer fired. Listen for `cc-viewer-close` and `cc-viewer-index-change` (`detail.index`) instead.
- The CSS custom properties `--cc-viewer-z-index-each` and Swiper's `--swiper-*` (`--swiper-theme-color`, `--swiper-navigation-color`, `--swiper-navigation-size`, and so on) are no longer read. Use `--cc-viewer-z-index` for the viewer stacking order and `--cc-slider-theme-color` / `--cc-slider-navigation-color` for carousel colors.
- The carousel background changed from white to black (`#000`) to match the viewer; letterboxed images now have black bars. Set the new `--cc-slider-background` custom property to `white` to restore the old look.
- Slides without `thumbnail-url` now get automatic thumbnails: Chuci fetches the source media, stores results in IndexedDB (`chuci-thumbnails`, up to 50 MB), and fetches YouTube thumbnails from `i.ytimg.com`. 1.x showed no thumbnail image. Add `auto-thumbnail="false"` to `cc-swiper` to turn this off (media-type icons are shown).
- `cc-swiper` no longer lets `pointerdown`, `pointermove`, `pointerup`, and `pointercancel` from inside the component reach outer elements, so swiping inside a map popup does not pan the map. `wheel` over the slides is also stopped. `click` and keyboard events still propagate, so outer delegated listeners keep working.
- Removed the exported classes and types `CcViewerBase`, `CcViewerImage`, `CcViewerPanorama`, `CcViewerYoutube`, `CcViewerVideo`, `CcViewer3DModel`, and `CcViewerGaussian`. `MediaItem`, `MediaItemInput`, `MediaType`, and `GenerateOptions` are now exported.
- The UMD build grew from about 0.90 MB to about 3.3 MB because three.js and Spark are bundled. Panorama viewing requires WebGL 2. Because three.js and Spark are bundled into `dist/`, they were moved out of `dependencies`; you do not need to install them.
- Unless the page already sets them, `cc-swiper` adds `tabindex="0"`, `role="region"`, `aria-roledescription="carousel"`, and `aria-label` to itself. Values set by the page are kept.
- Passing the 1.x form (a URL string) to `cc-viewer.open` throws a `TypeError`.

#### 2.0 added
- Added the `generateThumbnail` API for creating thumbnails from source media. Slides without `thumbnail-url` use cached thumbnails from IndexedDB or generate them sequentially in the background. Browser-based authoring tools can call the same API.
- Added zoom in, zoom out, fit to screen, and rotate left/right buttons (44 px) and keys (`+` `-` `0` `L` `R`) to the image viewer, restoring the operations that 1.x had through viewer.js. A "?" button (key `?`) lists the controls that apply to the current media; Escape closes the help first. The viewer buttons share one toolbar row at the top right, which wraps on narrow screens. Rotating the fitted view fits the rotated image again so the whole picture stays visible; after zooming or panning, rotating keeps the image point at the center and its apparent size. Focus no longer falls to the page when the bar hides or controls are rebuilt. The help appears below the "?" button and lists pointer controls per media type.
- Keyboard support: Enter or Space on a focused `cc-swiper` or its current slide opens the viewer, and slides and thumbnails are reachable with Tab. The current slide is announced (not during autoplay).
- The viewer is now modal: `aria-modal="true"`, Tab and Shift+Tab cycle inside it, the page behind it does not scroll, and focus returns to the opener when it closes.
- Autoplay pauses while a mouse pointer is over the carousel, while keyboard focus (`:focus-visible`) is inside it, and when the user prefers reduced motion. A stop/start button is shown at the bottom left.
- `cc-viewer.open` and `generateThumbnail` accept items with only `url` and `type` (`MediaItemInput`); missing fields get default values.

#### 2.0 fixed
- The `declare global` blocks in `dist/index.d.ts` no longer reorder between builds; their order is now deterministic (the published types are unchanged).
- Slide navigation starts at the current rendered positions and wraps offscreen slides outside the viewport. Navigation arrows are hidden for zero or one slide, and inactive dots are easier to see on the black bar.
- Removing a carousel cancels thumbnail work that nobody else is waiting for, and a stalled task gives way to the next one after its deadline. Gaussian thumbnail framing stays consistent across output resolutions.
- Applied Gaussian `camera-position` and `camera-target` to the camera instead of merely reading them.
- Honored 3D model `show-texture` when reopening the viewer and made `fit-to-container` affect the rendered view. `show-texture` values are read as in 1.0.3: absent or `"true"` shows the texture, any other value hides it.
- Video `fit-to-container` works as in 1.0.3 again: when present the video fills the frame; otherwise it is not enlarged beyond its resolution.
- Pressing a caption-bar dot keeps focus on it, and dots have a 24 × 24 px target. Viewer buttons fade only to 0.6 opacity when the bar hides. The bar stays while keyboard focus is inside it and reappears on key presses and focus changes. Below 480 px wide, five or more items show `n / N` instead of dots, and resizing switches again.
- The YouTube iframe sets `referrerpolicy="strict-origin-when-cross-origin"` and an `allow` list.
- Tapping a slide no longer presses the viewer button (close or "?") that appears under the finger: the viewer now opens on the following `click` instead of `pointerup`. A vertical drag no longer opens the viewer (moving more than 8 px in either direction cancels the tap).
- The one-line carousel caption shows its full text in a `title`. The image viewer's "fit to screen" button shows arrows pointing into a frame, so it is not mistaken for a zoom level or full screen.

## [1.0.3] - 2026-12-07

1.0.3-rc.1 と同じ内容の正式版です（版番号のみ変更）。変更点は 1.0.3-rc.1 までの各項を参照してください。

## [1.0.3-rc.1] - 2026-11-26

### 修正
- 1.0.2 の「既知の問題」で告知し、次の月次で直すと約束していた不具合を修正（#28）。`cc-swiper` を「前へ」で 1 回戻したあと `cc-viewer` で画像を送ると裏の `realIndex` が 1 つずれ、閉じたときに別の画像が表示される問題で、ループ中は `slideToLoop` を使うようになり、サムネイルクリックで起きる余分な移動もなくなった。

### Fixed
- Fixed the bug announced under "Known issues" in 1.0.2 and promised for the next monthly release (#28). After going back once with "previous" in `cc-swiper` and then navigating in `cc-viewer`, the underlying `realIndex` drifted by one and a different image was shown on close. Loop mode now uses `slideToLoop`, and the extra move on thumbnail click is gone.

## [1.0.2] - 2026-11-02

1.0.2-rc.1 と同じ内容の正式版です（版番号のみ変更）。変更点は 1.0.2-rc.1 までの各項を参照してください。

### 既知の問題
- `cc-swiper` を「前へ」で 1 回戻したあと `cc-viewer` で画像を送ると、裏の `realIndex` が 1 つずれ、閉じたときに別の画像が表示されます。1.0.1 から存在する不具合で、次の月次リリースで修正します。

### Known issues
- After going back once with "previous" in `cc-swiper` and then navigating in `cc-viewer`, the underlying `realIndex` is off by one, and a different image is shown on close. This bug has existed since 1.0.1 and will be fixed in the next monthly release.

## [1.0.2-rc.1] - 2026-10-25

### Security
- `cc-viewer-youtube`（`image-type="youtube"`）は https の URL だけを受け付けるようにした。YouTube の URL は埋め込み形式に直す（http の YouTube URL も https の埋め込みにする）。https でない URL（`http:` の YouTube 以外のページ・`javascript:` 等）は表示しない。スキームの無い URL（`www.youtube.com/watch?v=...`・`youtu.be/...` など。従来は埋め込みに変換していた）も表示しない。http のページを指定していた場合は https の URL に、スキームの無い URL には `https://` を付けて書き換えてください

## [1.0.1] - 2026-10-05

1.0.1-rc.2 と同じ内容の正式版です（版番号のみ変更）。変更点は 1.0.1-rc.2 までの各項を参照してください。

## [1.0.1-rc.2] - 2026-10-01

### Fixed
- `cc-swiper has-thumb` で、サムネイルをクリックするたびに `TypeError: Cannot read properties of undefined (reading 'swiper')` が出る不具合を修正（#5）

## [1.0.1-rc.1] - 2026-09-28

### Fixed
- swiper 12 で cc-swiper のナビゲーション矢印が二重に表示される不具合を修正

### Changed
- 依存関係を更新

## [0.1.0] - 2025-01-13

### Added
- Initial release of Chuci Web Components library
- `cc-swiper` component for creating multimedia carousels
- `cc-swiper-slide` component for individual carousel slides
- `cc-viewer` base viewer component with navigation support
- `cc-viewer-image` for displaying images with ViewerJS integration
- `cc-viewer-video` for HTML5 video playback
- `cc-viewer-youtube` for YouTube video embedding
- `cc-viewer-panorama` for 360° panoramic images
- `cc-viewer-3dmodel` for 3D model viewing with Three.js
- `cc-viewer-gaussian` for Gaussian Splatting visualization
- TypeScript type definitions
- ESM, CommonJS, and UMD build outputs

### Fixed
- Shadow DOM rendering issues for WebGL-based viewers (3D Model and Gaussian)
- Navigation button event handling across all viewer types
- Duplicate event listener registration
- ViewerJS timing issues in image viewer

### Changed
- Unified viewer implementation using Template Method pattern
- Simplified 3D model data format from pipe-separated to separate attributes
- Migrated to Code4History standards with @c4h scope