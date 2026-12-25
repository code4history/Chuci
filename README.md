<!-- SECTION 1: Header (badges, title) -->
<h1 align="center">Chuci</h1>

<p align="center">
  <a href="https://github.com/code4history/Chuci/actions/workflows/ci.yml"><img src="https://github.com/code4history/Chuci/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/@c4h/chuci" alt="License" /></a>
</p>

<!-- SECTION 2: Elevator Pitch -->
## About Chuci

Chuci is a standalone multimedia swiper and viewer Web Components library,
extracted from [Quyuan](https://github.com/code4history/Quyuan).
It provides a touch-enabled carousel and multimedia viewers (images, panoramas,
videos, YouTube, 3D models, Gaussian splats) without any framework dependencies.
The project name comes from
[楚辞 (Chuci)](https://en.wikipedia.org/wiki/Chu_Ci), an ancient Chinese
anthology of poems.

Chuci is open-source under the MIT License.

<!-- SECTION 3: Language switch link -->
**[Read this document in Japanese / 日本語で読む](README.ja.md)**

<!-- SECTION 4: Key Features -->
## Key Features

- Framework-agnostic: pure Web Components, works with any framework or vanilla JS
- Self-contained, touch-enabled carousel with looping, autoplay, keyboard, and pointer controls
- Multiple media types: images, panoramas, videos, YouTube, 3D models (glTF / GLB and OBJ), Gaussian splats
- Consistent fullscreen viewing with native image/video handling, three.js rendering, and Spark for Gaussian splats
- Automatic thumbnails generated from the original media and cached in IndexedDB
- Bundled three.js and Spark dependencies, with no framework or Lit runtime required
- Full TypeScript definitions

<!-- SECTION 5: Quick Start -->
## Quick Start

<!-- release-pinned:start -->
> **Current release: `1.0.3`**. This block is the only place in
> this repository that carries a release version; everything outside it is
> written against the 1.0 release.
> npm: [`@c4h/chuci`](https://www.npmjs.com/package/@c4h/chuci)
> [![npm](https://img.shields.io/npm/v/@c4h/chuci)](https://www.npmjs.com/package/@c4h/chuci)

### Install

```bash
# pnpm (recommended)
pnpm add @c4h/chuci

# npm
npm install @c4h/chuci
```

### Minimal usage

```html
<cc-swiper>
  <cc-swiper-slide
    thumbnail-url="thumb1.jpg"
    image-url="full1.jpg"
    image-type="image"
    caption="First image">
  </cc-swiper-slide>
  <cc-swiper-slide
    thumbnail-url="thumb2.jpg"
    image-url="full2.jpg"
    image-type="image"
    caption="Second image">
  </cc-swiper-slide>
</cc-swiper>

<script type="module">
  import '@c4h/chuci'
</script>
```

### CDN (jsDelivr)

```html
<script src="https://cdn.jsdelivr.net/npm/@c4h/chuci@1.0.3/dist/chuci.umd.js"></script>
<script>
  // Components are available globally as Chuci
  // Use custom elements directly in HTML
</script>
```

### API reference

- **API signatures** (release-dependent): see [`docs/api/`](docs/api/)

### Development

#### Setup
Clone the repository and install dependencies.

```bash
git clone https://github.com/code4history/Chuci.git
cd Chuci
pnpm install
```

#### Development Server

```bash
pnpm run dev
```

#### Build

```bash
pnpm run build
```

#### Test

```bash
pnpm test
```
<!-- release-pinned:end -->

<!-- SECTION 6: Prerequisites -->
## Prerequisites

> Runtime requirements (release-dependent).

- Development: Node.js `22` or `24` (the versions CI tests) and pnpm 12.x (recommended; CI is pinned to 12.x).
- All components: a browser with Web Components support (Custom Elements and Shadow DOM).
- Panorama, 3D model, and Gaussian viewing/thumbnails: WebGL 2.
- Image and video thumbnail generation: `OffscreenCanvas`; image generation also uses `createImageBitmap`.
- YouTube thumbnail retrieval: `fetch`; neither `OffscreenCanvas` nor WebGL is required.
- Persistent thumbnail caching: IndexedDB. If unavailable, browsing and in-memory thumbnails still work.

<!-- SECTION 7: Dependencies -->
## Content Security Policy

If the host page sets a CSP, add the source expressions needed by the features you use.

- Gaussian (Spark) uses `'wasm-unsafe-eval'` in `script-src` and `blob:` in `worker-src`. If creating the Blob worker throws, Spark tries a `data:` worker. Allow `data:` in `worker-src` only if you need that fallback.
- Automatic thumbnails use `blob:` for generated images and `data:` for media-type icons in `img-src`. The panorama and model texture decoders also use Blob images. Video thumbnail generation uses `blob:` in `media-src`. The carousel also uses `data:` image masks for its navigation arrows.
- YouTube playback uses `frame-src https://www.youtube.com https://www.youtube-nocookie.com`. For YouTube thumbnails, allow `https://i.ytimg.com` in `connect-src` for the fetch and in `img-src` for the direct-image fallback.
- Allow the origins that serve the package and its lazy-loaded chunks in `script-src`, fetched media in `connect-src`, and directly loaded images and video in `img-src` and `media-src` respectively. Use the actual source scheme for any `blob:` or `data:` media you supply.
- The components insert inline `<style>` blocks in their shadow roots. Permit those blocks in `style-src-elem` (or `style-src` if it governs style elements), for example by allowing hashes that match the bundled style text.

## Bundled dependencies

Chuci implements the carousel and viewers itself and bundles three.js and Spark.
It does not use Swiper.js, viewer.js, gsplat, or A-Frame. In the ESM build, the
code that uses three.js (panorama, 3D models, and Gaussian splats, including their
automatic thumbnails) is in separate chunks that are fetched the first time a
slide of one of those types is opened or needs a thumbnail. A page that shows only
images, video, and YouTube fetches none of them: the files it loads are about
0.09 MB (26 kB gzipped), down from 1.1 MB (240 kB gzipped). Spark is a further
chunk, fetched only for Gaussian slides. Keep all files from `dist/` together
when deploying; the chunks are found by relative `import()` paths, so Vite,
esbuild, or a `<script type="module">` that loads `dist/chuci.js` resolves them
without any setting (webpack splits them again its own way and needs
`output.publicPath` set, as for any split chunk, when its bundle is a module script). If a chunk cannot be fetched (offline, or a missing file), the viewer
shows "Failed to load the ... renderer" with the reason, and the next time the
slide is opened the chunk is fetched again. The UMD/CDN build contains
three.js and Spark in one file and loads no other file.

<!-- SECTION 8: Ecosystem / Related Repositories -->
## Ecosystem

Chuci is part of the Maplat ecosystem by [Code for History](https://github.com/code4history).
See the full ecosystem map (8 repositories + product/corporate sites):

📖 **Ecosystem Map** — *(the diagram is currently kept in a private planning
repository; the Sister repositories table below is the public substitute)*

### Sister repositories

| Repository | License | npm | Role |
|---|---|---|---|
| [Maplat](https://github.com/code4history/Maplat) | Apache 2.0 | `@maplat/ui` | Main viewer |
| [MaplatCore](https://github.com/code4history/MaplatCore) | Apache 2.0 | `@maplat/core` | Core library |
| [MaplatTin](https://github.com/code4history/MaplatTin) | Apache 2.0 | `@maplat/tin` | TIN conversion |
| [MaplatTransform](https://github.com/code4history/MaplatTransform) | Apache 2.0 | `@maplat/transform` | Coordinate transform |
| [MaplatEditor](https://github.com/code4history/MaplatEditor) | Apache 2.0 | — | Data authoring tool (desktop) |
| [Chuci](https://github.com/code4history/Chuci) | MIT | `@c4h/chuci` | Multimedia swiper & viewer Web Components |
| [Quyuan](https://github.com/code4history/Quyuan) | MIT | `@c4h/quyuan` | GeoJSON template engine + multimedia viewer Web Components |
| [Weiwudi](https://github.com/code4history/Weiwudi) | MIT | `@c4h/weiwudi` | Service Worker for tile cache |

> MaplatEditor is the data authoring tool used to create the maps and POIs
> that the viewers above render. The Maplat ecosystem is end-to-end:
> author with MaplatEditor, serve with any of the viewer libraries.

<!-- SECTION 9: Nayuta links -->
<!-- MIT-licensed repositories (Weiwudi / Quyuan / Chuci) carry no Nayuta link. -->

<!-- SECTION 10: License -->
## License

MIT License — see [LICENSE](LICENSE).

```
Copyright (c) 2024-2026 Code for History

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

<!-- SECTION 11: Contributors / Sponsors (optional) -->
<!-- Chuci has no Contributors / Sponsors section. -->

---

## Upgrading from 1.x to 2.0

2.0 contains breaking changes. The full list is in the [CHANGELOG](CHANGELOG.md); step-by-step instructions with code are in ["Migrating to 2.0" in `docs/api/chuci.md`](docs/api/chuci.md#migrating-to-20).

- Pages that only write `cc-swiper` / `cc-swiper-slide` in HTML keep working without markup changes. Deploy all files in `dist/` together (the ESM build loads the three.js and Spark code from separate chunks, only when a panorama, 3D model, or Gaussian slide needs it).
- The media-specific `cc-viewer-*` elements were removed. Use `cc-viewer` instead.
- If your JavaScript uses `cc-viewer.open(url, type, attributes)`, `setSwiper`, `setCurrentSlideIndex`, `cc-swiper.slider`, or `slidechange`, switch to `open(items, index, { loop })`, `openViewer(index)`, `cc-swiper-index-change`, and `cc-viewer-index-change`.
- The `youtube` type displays YouTube videos only. Slides that pointed it at other pages now show an error.
- Gaussian `camera-position` / `camera-target` and 3D model `show-texture` / `fit-to-container` now take effect. Check how data that carried these previously ignored attributes looks.
- If your page sets a CSP, add the sources listed under "Content Security Policy" above.
- The viewer no longer fires `close`, `navigate-prev`, or `navigate-next`; use `cc-viewer-close` and `cc-viewer-index-change`.
- `--cc-viewer-z-index-each` and the `--swiper-*` CSS properties are no longer read; use `--cc-viewer-z-index`, `--cc-slider-theme-color`, and `--cc-slider-navigation-color`.
- The carousel background is now black (`#000`). Set `--cc-slider-background: white` to restore the old look.
- The carousel is Chuci's own implementation instead of Swiper, so slide movement timing, how a slide follows the finger, and the look of the pagination dots may differ from 1.x. The `swiper` dependency is gone.
- Slides without `thumbnail-url` get automatic thumbnails (the source media is fetched, results are stored in IndexedDB up to 50 MB, and YouTube thumbnails come from `i.ytimg.com`). Add `auto-thumbnail="false"` to `cc-swiper` to turn this off.
- `cc-swiper` keeps pointer events (`pointerdown` and friends) inside the component and `wheel` inside the slides. `click` and keyboard events still reach outer listeners.
- `cc-swiper` adds `tabindex`, `role="region"`, `aria-roledescription`, and `aria-label` unless the page sets them.
- The `CcViewerBase` / `CcViewerImage` / ... / `CcViewerGaussian` classes are no longer exported.
- The UMD build is about 3.3 MB (about 0.90 MB in 1.0.3) because three.js and Spark are bundled; panorama viewing requires WebGL 2.
- `show-texture` and video `fit-to-container` are read as in 1.0.3.

## Migration from Quyuan

If you are migrating from the original Quyuan implementation:

1. Change imports from `quyuan` to `@c4h/chuci`
2. Component names remain the same (`cc-swiper`, `cc-swiper-slide`, etc.)
3. 3D model URLs no longer use pipe-separated format:
   ```html
   <!-- Old -->
   <cc-swiper-slide image-url="model.obj|model.mtl" ...>

   <!-- New -->
   <cc-swiper-slide image-url="model.obj" material-url="model.mtl" ...>
   ```

## Credits

Extracted from [Quyuan](https://github.com/code4history/Quyuan) by Code for History.
