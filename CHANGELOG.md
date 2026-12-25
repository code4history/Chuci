# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

2.0.0 として公開する予定の変更です。1.x からの移行の手順は [docs/api/chuci.ja.md](https://github.com/code4history/Chuci/blob/master/docs/api/chuci.ja.md#20-への移行) を参照してください。

Changes planned for release as 2.0.0. For upgrading from 1.x, see [docs/api/chuci.md](https://github.com/code4history/Chuci/blob/master/docs/api/chuci.md#migrating-to-20).

### 日本語

#### 2.0 の破壊的変更
- メディア別の `cc-viewer-base`・`cc-viewer-image`・`cc-viewer-panorama`・`cc-viewer-youtube`・`cc-viewer-video`・`cc-viewer-3dmodel`・`cc-viewer-gaussian` 要素を削除し、全メディアで `cc-viewer` に統一した。
- `cc-viewer.open(url, type, attributes)` を `open(items, index, { loop })` に変更した。`setSwiper`・`setCurrentSlideIndex` と、基盤の Swiper を返す `cc-swiper.slider` を削除した。`cc-swiper.openViewer` は `openViewer(index)` となり、スライド変更イベントは `slidechange` から `cc-swiper-index-change`（`detail.index`）へ変わった。ビューアの連携には `cc-viewer-index-change`・`cc-viewer-close` を使う。
- カルーセルと画像・360 度ビューアを自前の実装へ替え、Gaussian の描画を Spark へ移した。Swiper・viewer.js・gsplat への依存と A-Frame の CDN 読み込みは無くなった（`dependencies` は空。three.js と Spark は `dist/` に内包するので、利用側で入れる必要はない）。
- スライダーの置き換えにより、スライドの移動の時間、指に追従する動き、ページ表示の点の見た目は 1.x（Swiper）のときとは変わりうる。`swiper` パッケージへの依存は無くなった（1.x は Swiper 12 の Navigation・Pagination・Autoplay・Thumbs を使っていた）。
- `youtube` 種別は YouTube の動画だけを表示する。以前は YouTube と判定できない HTTPS ページもそのまま枠に表示していた。
- メディア別ビューアが出していたイベント `close`・`navigate-prev`・`navigate-next` は出なくなった。閉じたことは `cc-viewer-close`、前後の移動は `cc-viewer-index-change`（`detail.index`）で受ける。
- CSS 変数 `--cc-viewer-z-index-each` と、Swiper の `--swiper-*`（`--swiper-theme-color`・`--swiper-navigation-color`・`--swiper-navigation-size` など）は読まなくなった。ビューアの重なり順は `--cc-viewer-z-index`、スライダーの色は `--cc-slider-theme-color`・`--cc-slider-navigation-color` で指定する。
- スライダーの背景を白から黒（`#000`）に変えた（ビューアと揃え、縦横比の合わない画像の余白を黒にする）。白に戻すには新しい CSS 変数 `--cc-slider-background` に `white` を指定する。
- `thumbnail-url` を省いたスライドは、サムネイルを自動で作る（元メディアを fetch し、IndexedDB の `chuci-thumbnails` に最大 50 MB 保存。YouTube は `i.ytimg.com` から取得）。元メディアの配信元に CORS の許可が要り、Content Security Policy を使うページでは `connect-src` に元メディアの配信元、`connect-src`・`img-src` に `https://i.ytimg.com` を許可する（詳しくは docs/api の Content Security Policy の節）。1.x はサムネイル画像を表示しなかった。止めるには `cc-swiper` に `auto-thumbnail="false"` を付ける（種類のアイコンを表示する）。
- `cc-swiper` は、部品の中の `pointerdown`・`pointermove`・`pointerup`・`pointercancel` を外へ伝えない（地図のポップアップの中でスワイプしても地図が動かないように）。スライドの上の `wheel` も伝えない。`click` とキー操作は伝わるので、外側の委譲リスナーはそのまま使える。
- 公開していた型・クラス `CcViewerBase`・`CcViewerImage`・`CcViewerPanorama`・`CcViewerYoutube`・`CcViewerVideo`・`CcViewer3DModel`・`CcViewerGaussian` を削除した。新たに `MediaItem`・`MediaItemInput`・`MediaType`・`GenerateOptions` を公開する。
- UMD の大きさが約 0.90 MB から約 3.3 MB になった（three.js と Spark を内包）。パノラマの表示には WebGL 2 が要る。
- ES モジュール版の配布物が 1 ファイルから 9 ファイルになった。`dist/chuci.js` は入口だけ（数百バイト）で、本体（カルーセル・画像・動画・YouTube・サムネイルの共通部分。約 0.09 MB、gzip で 26 kB）は `dist/index-*.js` にある。three.js を使う部分は、その種類のスライドを最初に開くとき（またはそのサムネイルを作るとき）に読み込む別の chunk に分けた。three.js 本体と描画の土台は `dist/three-stage-*.js`（約 0.98 MB、gzip で 0.2 MB）、パノラマは `dist/panorama-renderer-*.js`、OBJ の 3D モデルは `dist/model-renderer-*.js`、両者が使う視点操作は `dist/orbit-rig-*.js`、Gaussian の描画（Spark）は `dist/gaussian-renderer-*.js`、glTF の読み取りは `dist/gltf-model-*.js`、Meshopt 圧縮の復号器は Meshopt のモデルのときだけ読む `dist/meshopt_decoder.module-*.js` にある。画像・動画・YouTube だけのページは、three.js を含む chunk を 1 つも取得しない。chunk は `import()` の相対パスで読むので、`dist/` の中身を同じフォルダに置けば（CDN のフォルダ配信を含む）どこからでも解決できる。取得できないとき（オフライン・ファイルの欠落）は、ビューアが「Failed to load the 3D model renderer」のように理由を出し、`generateThumbnail` も同じ文で拒否する。失敗は覚えず、次に開く・要求するときに取得し直す。ファイル名にはハッシュが付き、版ごとに変わる。`dist/chuci.js` だけを置く配り方では何も表示されなくなるので、移行するときは `dist/` の全ファイルをまとめて同じ場所に置く（版を上げるたびに古い chunk と入れ替える）。UMD 版（`dist/chuci.umd.js`）は 1 ファイルのまま。
- `cc-swiper` は、利用側が付けていなければ `tabindex="0"`・`role="region"`・`aria-roledescription="carousel"`・`aria-label` を自分に付ける。利用側が付けた値は上書きしない。
- `cc-viewer.open` に 1.x の形（文字列の URL）を渡すと `TypeError` を投げる。

#### 2.0 の追加
- npm のパッケージに日本語の README（`README.ja.md`）を入れた。
- 元メディアからサムネイルを生成する `generateThumbnail` API を追加。`thumbnail-url` がないスライドでは IndexedDB の保存済みサムネイルを使い、なければ裏で 1 件ずつ生成する。ブラウザ上の作成ツールからも同じ API を呼べる。
- 画像ビューアに拡大・縮小・画面に合わせる・左右回転のボタン（44px）と、キー操作（`+` `-` `0` `L` `R`）を追加（1.x の viewer.js にあった操作）。ビューアに操作の説明を出す「?」ボタンを追加（キー `?`。今のメディアで使える操作だけを一覧で出し、Esc でまず説明を閉じる）。操作のボタンは右上の 1 列にまとめ、狭い画面では折り返す。拡大も移動もしていない状態で回すと全体が収まるよう合わせ直し、拡大や移動をしてから回すと画面の中心にある画像の点と見かけの大きさを保つ。帯が隠れたりボタン・点が作り直されたりしても、フォーカスはページへ落とさない。説明は「?」の下に出し、ポインタの操作もメディアごとに出し分ける。
- キーボードだけで使えるようにした。フォーカスした `cc-swiper` や今のスライドで Enter・Space を押すとビューアが開き、スライド・サムネイルは Tab で辿れる。今のスライドは読み上げで知らせる（自動送り中は知らせない）。
- ビューアをモーダルにした（`aria-modal="true"`、Tab・Shift+Tab は中で循環、開いている間は裏のページがスクロールしない、閉じると開いた元へフォーカスを戻す）。
- 自動送りは、マウスのポインタが上にある間・キーボードのフォーカス（`:focus-visible`）が中にある間・OS で「視差効果を減らす」設定のときは止まる。止める・再開するボタンを左下に出す。
- `cc-viewer.open` と `generateThumbnail` は `url` と `type` だけの項目も受け取る（`MediaItemInput`。足りない項目は既定値で埋める）。
- `image-type="3dmodel"` で glTF 2.0（`.glb`・`.gltf`）を表示できるようにした。形式は URL の拡張子（クエリ・フラグメントを除く）で判別し、拡張子のない URL は `Content-Type` か先頭のバイトで見分ける（OBJ の読み方は変えていない）。`fit-to-container`・`camera-position`・`camera-target`・`show-texture`・`debug-mode`・自動サムネイルは OBJ と同じく効く。PBR の材質は、ブラウザ内で作る環境光（外部の HDR は取得しない）と Khronos PBR Neutral のトーンマップで照らす。`.gltf` が参照する `.bin`・画像は同じフォルダから相対パスで読み、読めなければビューアに誤りを出す。Meshopt 圧縮は three.js 同梱の復号器で対応する。Draco と KTX2 は未対応で、「Unsupported glTF compression」の誤りを出す（復号器を CDN から取得しないため）。アニメーションは再生せず、保存されている姿で表示する。glTF の読み取りは必要なときだけ読み込む別の chunk にある。
- メディア項目の補助関数 `readMediaItem(element)`（スライドの要素から項目を読む）・`normalizeMediaItem(input)`（省いた項目を既定値で埋める）と、サムネイルの作り方の版 `THUMBNAIL_GENERATOR_VERSION` を公開した。

#### 2.0 の修正
- Gaussian で `camera-position`・`camera-target` を読むだけでカメラへ適用していなかった問題を修正。
- 3D メッシュで `show-texture` が開くたびに初期値へ戻っていた問題と、`fit-to-container` が表示へ反映されなかった問題を修正。`show-texture` は、属性がない・`"true"` なら表示、それ以外は非表示。
- YouTube の iframe に `referrerpolicy="strict-origin-when-cross-origin"` と `allow` を付けた。

### English

#### 2.0 breaking changes
- Removed the media-specific `cc-viewer-base`, `cc-viewer-image`, `cc-viewer-panorama`, `cc-viewer-youtube`, `cc-viewer-video`, `cc-viewer-3dmodel`, and `cc-viewer-gaussian` elements. All media now use `cc-viewer`.
- Replaced `cc-viewer.open(url, type, attributes)` with `open(items, index, { loop })`. Removed `setSwiper`, `setCurrentSlideIndex`, and `cc-swiper.slider`, which exposed the underlying Swiper instance. `cc-swiper.openViewer` is now `openViewer(index)`, and the slide-change event is `cc-swiper-index-change` (`detail.index`) instead of `slidechange`. Use `cc-viewer-index-change` and `cc-viewer-close` for viewer integration.
- Replaced the carousel and image/panorama viewers with Chuci's own implementations and moved Gaussian rendering to Spark. The Swiper, viewer.js, and gsplat dependencies and the A-Frame CDN loading are gone (`dependencies` is now empty; three.js and Spark are bundled into `dist/`, so you do not need to install them).
- With the carousel replacement, slide movement timing, how a slide follows the finger, and the look of the pagination dots may differ from 1.x (Swiper). The `swiper` package dependency is gone (1.x used Swiper 12 for Navigation, Pagination, Autoplay, and Thumbs).
- The `youtube` type now displays YouTube videos only. Previously it embedded other HTTPS pages directly in the frame.
- The `close`, `navigate-prev`, and `navigate-next` events of the media-specific viewers are no longer fired. Listen for `cc-viewer-close` and `cc-viewer-index-change` (`detail.index`) instead.
- The CSS custom properties `--cc-viewer-z-index-each` and Swiper's `--swiper-*` (`--swiper-theme-color`, `--swiper-navigation-color`, `--swiper-navigation-size`, and so on) are no longer read. Use `--cc-viewer-z-index` for the viewer stacking order and `--cc-slider-theme-color` / `--cc-slider-navigation-color` for carousel colors.
- The carousel background changed from white to black (`#000`) to match the viewer; letterboxed images now have black bars. Set the new `--cc-slider-background` custom property to `white` to restore the old look.
- Slides without `thumbnail-url` now get automatic thumbnails: Chuci fetches the source media, stores results in IndexedDB (`chuci-thumbnails`, up to 50 MB), and fetches YouTube thumbnails from `i.ytimg.com`. The media server must allow CORS; on pages with a Content Security Policy, allow the media origins in `connect-src` and `https://i.ytimg.com` in `connect-src` and `img-src` (see the Content Security Policy section of docs/api). 1.x showed no thumbnail image. Add `auto-thumbnail="false"` to `cc-swiper` to turn this off (media-type icons are shown).
- `cc-swiper` no longer lets `pointerdown`, `pointermove`, `pointerup`, and `pointercancel` from inside the component reach outer elements, so swiping inside a map popup does not pan the map. `wheel` over the slides is also stopped. `click` and keyboard events still propagate, so outer delegated listeners keep working.
- Removed the exported classes and types `CcViewerBase`, `CcViewerImage`, `CcViewerPanorama`, `CcViewerYoutube`, `CcViewerVideo`, `CcViewer3DModel`, and `CcViewerGaussian`. `MediaItem`, `MediaItemInput`, `MediaType`, and `GenerateOptions` are now exported.
- The UMD build grew from about 0.90 MB to about 3.3 MB because three.js and Spark are bundled. Panorama viewing requires WebGL 2. 
- The ES module build is now nine files instead of one. `dist/chuci.js` is only the entry (a few hundred bytes); the code shared by the carousel, the image, video and YouTube viewers, and thumbnails (about 0.09 MB, 26 kB gzipped) is in `dist/index-*.js`. The code that uses three.js is split into chunks that are loaded when the first slide of that type is opened (or its thumbnail is generated): three.js itself and the drawing base are in `dist/three-stage-*.js` (about 0.98 MB, 0.2 MB gzipped), panoramas in `dist/panorama-renderer-*.js`, OBJ 3D models in `dist/model-renderer-*.js`, the camera controls both use in `dist/orbit-rig-*.js`, Gaussian rendering (Spark) in `dist/gaussian-renderer-*.js`, the glTF reader in `dist/gltf-model-*.js`, and the Meshopt decoder (loaded only for Meshopt models) in `dist/meshopt_decoder.module-*.js`. A page of images, video, and YouTube links fetches no chunk that holds three.js. The chunks are loaded with relative `import()` paths, so they resolve from any location that serves the files of `dist/` together in one folder, including a CDN folder. When a chunk cannot be fetched (offline, a missing file), the viewer shows the reason, for example "Failed to load the 3D model renderer", and `generateThumbnail` rejects with the same message; the failure is not remembered, and the next open or request fetches the chunk again. The file names carry a hash that changes between versions. Serving `dist/chuci.js` alone no longer works (nothing is displayed): when upgrading, deploy every file in `dist/` together in the same place, and replace the old chunks on each upgrade. The UMD build (`dist/chuci.umd.js`) is still one file.
- Unless the page already sets them, `cc-swiper` adds `tabindex="0"`, `role="region"`, `aria-roledescription="carousel"`, and `aria-label` to itself. Values set by the page are kept.
- Passing the 1.x form (a URL string) to `cc-viewer.open` throws a `TypeError`.

#### 2.0 added
- The npm package now includes the Japanese README (`README.ja.md`).
- Added the `generateThumbnail` API for creating thumbnails from source media. Slides without `thumbnail-url` use cached thumbnails from IndexedDB or generate them sequentially in the background. Browser-based authoring tools can call the same API.
- Added zoom in, zoom out, fit to screen, and rotate left/right buttons (44 px) and keys (`+` `-` `0` `L` `R`) to the image viewer, restoring the operations that 1.x had through viewer.js. A "?" button (key `?`) lists the controls that apply to the current media; Escape closes the help first. The viewer buttons share one toolbar row at the top right, which wraps on narrow screens. Rotating the fitted view fits the rotated image again so the whole picture stays visible; after zooming or panning, rotating keeps the image point at the center and its apparent size. Focus no longer falls to the page when the bar hides or controls are rebuilt. The help appears below the "?" button and lists pointer controls per media type.
- Keyboard support: Enter or Space on a focused `cc-swiper` or its current slide opens the viewer, and slides and thumbnails are reachable with Tab. The current slide is announced (not during autoplay).
- The viewer is now modal: `aria-modal="true"`, Tab and Shift+Tab cycle inside it, the page behind it does not scroll, and focus returns to the opener when it closes.
- Autoplay pauses while a mouse pointer is over the carousel, while keyboard focus (`:focus-visible`) is inside it, and when the user prefers reduced motion. A stop/start button is shown at the bottom left.
- `cc-viewer.open` and `generateThumbnail` accept items with only `url` and `type` (`MediaItemInput`); missing fields get default values.
- `image-type="3dmodel"` now shows glTF 2.0 (`.glb` and `.gltf`). The format is decided by the URL extension (the query string and the fragment are ignored), or by the `Content-Type` or the first bytes when the URL has no extension; OBJ loading is unchanged. `fit-to-container`, `camera-position`, `camera-target`, `show-texture`, `debug-mode`, and automatic thumbnails work as for OBJ. PBR materials are lit by an environment generated in the browser (no external HDR is fetched) with Khronos PBR Neutral tone mapping. The `.bin` and image files that a `.gltf` refers to are read by relative path from the same folder, and an unreadable one is reported in the viewer. Meshopt compression is supported with the decoder bundled in three.js. Draco and KTX2 are not supported and show an "Unsupported glTF compression" error (the decoders are not fetched from a CDN). Animations are not played; the stored pose is shown. The glTF reader is a separate chunk loaded only when needed.
- Exported the media item helpers `readMediaItem(element)` (reads an item from a slide element) and `normalizeMediaItem(input)` (fills omitted fields with defaults), and `THUMBNAIL_GENERATOR_VERSION`, the version of the thumbnail generator.

#### 2.0 fixed
- Applied Gaussian `camera-position` and `camera-target` to the camera instead of merely reading them.
- Honored 3D model `show-texture` when reopening the viewer and made `fit-to-container` affect the rendered view. `show-texture`: absent or `"true"` shows the texture, any other value hides it.
- The YouTube iframe sets `referrerpolicy="strict-origin-when-cross-origin"` and an `allow` list.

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