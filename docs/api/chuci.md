# Chuci Components

Web Components and browser APIs provided by `@c4h/chuci`.

## Supported Media Types

- **image**: Regular images (JPEG, PNG, GIF, etc.). Unknown `image-type` values are also treated as `image`.
- **panorama**: 360° equirectangular images rendered with three.js.
- **youtube**: YouTube videos.
- **video**: HTML5 videos (MP4, WebM, etc.) with native playback controls.
- **3dmodel**: glTF / GLB models (`.glb`, `.gltf`) and OBJ models with an optional MTL material.
- **gaussian**: Gaussian splatting files rendered with Spark, loaded on demand.

The carousel and image viewer are implemented by Chuci itself. It does not use
Swiper.js, viewer.js, gsplat, or A-Frame.

## Components

### `<cc-swiper>`

The carousel container. Two or more slides loop; slides always snap one item at
a time. Autoplay advances every 5 seconds, pauses while this carousel's viewer
is open, and resumes at the viewer's last selected item after it closes. It also
pauses while a mouse pointer is over the carousel or keyboard focus
(`:focus-visible`) is inside it, does not start when the user prefers reduced
motion, and can be stopped with the stop/start button at the bottom left. Focus
that returns to the carousel after a mouse-opened viewer closes does not pause it.

**Attributes:**

- `has-thumb`: Show the thumbnail gallery instead of the dot indicator.
- `autoplay`: Enable automatic advancement.
- `auto-thumbnail="false"`: Do not read cached thumbnails or generate thumbnails
  for slides without `thumbnail-url`; show media-type icons instead.

**Keyboard and accessibility:**

- The carousel is focusable (`tabindex="0"` unless the page sets `tabindex`) and
  is exposed as `role="region"` with `aria-roledescription="carousel"`. Set
  `aria-label` to name it; otherwise "Media carousel" is used.
- Left and Right Arrow move between slides. Enter or Space on the carousel or on
  the current slide opens the viewer. A tap or click on a slide opens it (on the
  `click` that follows the release); moving more than 8 px in either direction
  (a swipe, or a vertical drag over a map) does not. The current slide and the thumbnails are
  reachable with Tab; Enter or Space on a thumbnail selects it.
- The current slide is announced through a polite live region, except while
  autoplay is running.
- Pointer events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`)
  do not leave the component, and `wheel` does not leave the slide area, so that
  swiping inside a map popup does not pan the map. `click` and keyboard events
  propagate normally.

**Properties:**

- `index` (number): Current zero-based slide index.
- `items` (`MediaItem[]`): Media items read from the slides.
- `slides` (`Element[]`): Current `cc-swiper-slide` children.
- `loop` (boolean): Whether the carousel currently loops.

**Methods:**

- `goTo(index: number, opts?: { animate?: boolean })`: Move to a zero-based slide index.
- `openViewer(index: number): Promise<void>`: Open the fullscreen viewer at a zero-based slide index.
- `pauseAutoplay()`: Pause the autoplay timer.
- `resumeAutoplay()`: Resume autoplay when the `autoplay` attribute is present and
  nothing else (hover, focus, the stop button, reduced motion, an open viewer) holds it.

**Events:**

- `cc-swiper-index-change`: Fired after the slide index changes or `goTo` is called.
  - `detail.index`: Current zero-based slide index.

### `<cc-swiper-slide>`

Defines one media item. The same attributes are used for display and thumbnail
generation.

| Attribute | Meaning |
|---|---|
| `image-url` | URL of the full media (required). |
| `image-type` | `image`, `panorama`, `youtube`, `video`, `3dmodel`, or `gaussian` (required). |
| `thumbnail-url` | Explicit thumbnail URL. It takes precedence over cached and generated thumbnails. |
| `caption` | Caption shown in the carousel and viewer. |
| `material-url` | MTL material URL for an OBJ `3dmodel`. Ignored for glTF, which carries its own materials. |
| `camera-position` | Initial camera position as `"x,y,z"` for `3dmodel` and `gaussian`. |
| `camera-target` | Initial camera target as `"x,y,z"` for `3dmodel` and `gaussian`. |
| `show-texture` | 3D model texture. Absent or `"true"` shows it; any other value (including `""` and `"false"`) hides it, as in 1.0.3. The setting is honored when the viewer opens. |
| `fit-to-container` | Boolean attribute. Fit the whole 3D model in the container (explicit camera position/target values take precedence). For `video`, enlarge the video to fill the frame; without it a video is not enlarged beyond its resolution. |
| `debug-mode` | Boolean attribute. Show the shared debug panel; 3D media include view and loading values. |

`fit-to-container` and `debug-mode` are true when present, including when their
value is empty. Gaussian `camera-position` and `camera-target`, and 3D model
`show-texture` and `fit-to-container`, are applied to the rendered view.

### `<cc-viewer>`

The single fullscreen viewer used for every media type. A `cc-swiper` creates it
automatically when needed. The former media-specific `cc-viewer-*` elements are
not part of the public API.

**Properties:**

- `index` (number): Current zero-based item index.

**Methods:**

- `open(items: MediaItemInput[], index?: number, opts?: { loop?: boolean })`: Open a media list at a zero-based index. Each item needs `url` and `type`; other fields are optional. Passing anything other than an array (such as the 1.x `open(url, type, attributes)` form) throws a `TypeError`.
- `close()`: Close the viewer and restore focus when possible.

**Events:**

- `cc-viewer-index-change`: Fired when the viewer moves to another item.
  - `detail.index`: Current zero-based item index.
- `cc-viewer-close`: Fired when the viewer closes.

Both index-change events bubble and cross shadow DOM boundaries. Viewer
navigation uses the buttons and keyboard rather than swipe gestures.

The viewer is a modal dialog (`aria-modal="true"`). While it is open, Tab and
Shift+Tab cycle through its controls, the page behind it does not scroll, and
closing it returns focus to the element that opened it.

| Key | Action |
|---|---|
| Left / Right Arrow | Previous / next item |
| Escape | Close |
| `?` | Show or hide the controls help |
| `+` / `-` | Zoom in / out (images) |
| `0` | Fit to screen (images; resets the view of 3D media) |
| `L` / `R` | Rotate left / right by 90° (images) |

The image viewer also shows zoom in, zoom out, fit to screen, rotate left, and
rotate right buttons in the toolbar at the top right, next to the "?" and close
buttons; the toolbar wraps on narrow screens, keeping "?" and close on the same
row. Rotating the fitted view (no zoom, no pan) fits the rotated image again so
the whole picture stays visible, which is how a sideways photo is turned
upright. After zooming or panning, rotating keeps the image point at the center
of the view and its apparent size (within the zoom limits). The help uses the
same words for an action throughout each media type (for example "reset camera"
for 3D). When the bar hides or the buttons, dots, or counter are rebuilt, focus
moves to the same kind of control, the `n / N` field, or the media area instead
of falling to the page. The "?" button lists, right below itself, the
pointer and keyboard controls that apply to the current media. Closing help
that was opened with the `?` key by pressing Escape returns focus to where it
was. While keyboard focus (`:focus-visible`) is in the caption bar or the help
is open, the bar does not hide; any key press or focus change shows it again.

### Media item helpers

`readMediaItem(element: Element): MediaItem` reads a slide into the object used
by `cc-viewer.open` and `generateThumbnail`. `normalizeMediaItem(input:
MediaItemInput): MediaItem` fills omitted fields with their defaults. The
`MediaItem`, `MediaItemInput`, `MediaType`, and `GenerateOptions` TypeScript
types are exported from `@c4h/chuci`.

## Migrating to 2.0

### HTML-only use

Existing `cc-swiper` and `cc-swiper-slide` markup needs no API changes. Review the
new shared appearance and dependency/deployment changes: Swiper.js, viewer.js,
gsplat, and the A-Frame CDN are gone; three.js is bundled. With the ESM build,
keep every file in `dist/` together so the separate chunks can load on demand:
the three.js code (panorama, 3D models, Gaussian splats, and their automatic
thumbnails) is fetched when the first such slide is opened, and a page of images,
video, and YouTube fetches none of it. Spark is a further chunk for Gaussian
slides. The UMD/CDN build is one file with everything in it.

Also review attributes that previously did not affect rendering. Gaussian
`camera-position` and `camera-target`, and 3D model `show-texture` and
`fit-to-container`, now work. In particular, `fit-to-container` is a boolean
attribute: `fit-to-container="false"` still enables fitting because the
attribute is present. Remove the attribute to disable it.

### Direct JavaScript viewer control

Convert the old URL/type/attributes call to an array of media items and pass
the initial index separately. Only `url` and `type` are required; the old call
now throws a `TypeError`.

```typescript
import type { MediaItemInput } from '@c4h/chuci';

// Before
const swiper = document.querySelector('cc-swiper');
const viewer = document.querySelector('cc-viewer');
viewer.setSwiper(swiper);
viewer.open('photo.jpg', 'image', { caption: 'A photo' });
viewer.setCurrentSlideIndex(0);

// After
const items: MediaItemInput[] = [
  { url: 'photo.jpg', type: 'image', caption: 'A photo' },
  { url: 'next.jpg', type: 'image', caption: 'Next photo' }
];
viewer.open(items, 0, { loop: true });
```

`setSwiper` and `setCurrentSlideIndex` have been removed. For a viewer linked to
a carousel, call `swiper.openViewer(index)`; no separate `setSwiper` call is
needed. Track direct viewer navigation with `cc-viewer-index-change` and its
`detail.index` instead of `setCurrentSlideIndex`:

```javascript
await swiper.openViewer(1);

document.addEventListener('cc-viewer-index-change', (event) => {
  console.log(event.detail.index);
});
```

The old media-specific `cc-viewer-*` elements are no longer available; use the
single `cc-viewer` for direct control.

### Other changes to check

- **Events.** The media-specific viewers fired `close`, `navigate-prev`, and
  `navigate-next`. These are gone: listen for `cc-viewer-close` and
  `cc-viewer-index-change` (`detail.index`).
- **CSS custom properties.** `--cc-viewer-z-index-each` and Swiper's
  `--swiper-*` properties (`--swiper-theme-color`, `--swiper-navigation-color`,
  `--swiper-navigation-size`, ...) are no longer read. Use `--cc-viewer-z-index`
  and `--cc-slider-theme-color` / `--cc-slider-navigation-color`.
- **Carousel background.** Changed from white to black (`#000`). Set
  `--cc-slider-background: white` to restore the old look.
- **Automatic thumbnails.** Slides without `thumbnail-url` now show generated
  thumbnails. Chuci fetches the source media (the server must allow CORS),
  stores the results in IndexedDB (`chuci-thumbnails`, up to 50 MB), and
  fetches YouTube thumbnails from `https://i.ytimg.com`. Add
  `auto-thumbnail="false"` to `cc-swiper` to turn this off.
- **Event propagation.** `cc-swiper` keeps pointer events inside the component
  and `wheel` inside the slide area. Outer listeners for `pointerdown` and
  similar no longer see them; `click` and keyboard listeners still work.
- **Accessibility attributes.** `cc-swiper` adds `tabindex="0"`,
  `role="region"`, `aria-roledescription="carousel"`, and `aria-label` unless
  the page already sets them.
- **Exported types.** `CcViewerBase`, `CcViewerImage`, `CcViewerPanorama`,
  `CcViewerYoutube`, `CcViewerVideo`, `CcViewer3DModel`, and
  `CcViewerGaussian` are no longer exported.
- **Size and requirements.** The UMD build is about 3.3 MB (about 0.90 MB in
  1.0.3) because three.js and Spark are bundled. The ESM build splits them off:
  the files a page loads up front are about 0.09 MB (26 kB gzipped), and the
  three.js chunk (about 0.98 MB, 0.2 MB gzipped) is fetched when a panorama, 3D
  model, or Gaussian slide is first opened or needs an automatic thumbnail. Panorama
  viewing requires WebGL 2. three.js and Spark are no longer listed in `dependencies`.
- **Loading the chunks.** The chunks are found by relative `import()` paths, so Vite,
  esbuild, and a `<script type="module">` that loads `dist/chuci.js` resolve them
  with no setting; nothing is fetched from another origin. webpack splits the chunks
  again its own way, and, as for any chunk it splits, its `output.publicPath` must be
  set (not `auto`) when the bundle is loaded as a module script. A slide
  that is closed or left before its chunk arrives draws nothing. If a chunk cannot be fetched
  (offline, a missing file), the viewer shows "Failed to load the panorama
  renderer" (or "3D model renderer", "Gaussian splat renderer") with the reason, `generateThumbnail`
  rejects with the same message, and a later open or request fetches the chunk again.
- **`show-texture` and video `fit-to-container`** are read as in 1.0.3 (see the
  attribute table above).

## Usage Examples

### Programmatic carousel and viewer control

```javascript
import '@c4h/chuci';

const swiper = document.querySelector('cc-swiper');
swiper.goTo(1);
await swiper.openViewer(1);

swiper.addEventListener('cc-swiper-index-change', (event) => {
  console.log('Carousel index:', event.detail.index);
});

document.addEventListener('cc-viewer-index-change', (event) => {
  console.log('Viewer index:', event.detail.index);
});

document.addEventListener('cc-viewer-close', () => {
  console.log('Viewer closed');
});
```

### Thumbnail gallery and autoplay

```html
<cc-swiper has-thumb autoplay>
  <cc-swiper-slide image-url="first.jpg" image-type="image" caption="First"></cc-swiper-slide>
  <cc-swiper-slide image-url="second.jpg" image-type="image" caption="Second"></cc-swiper-slide>
</cc-swiper>
```

### 3D model

```html
<cc-swiper-slide
  image-url="model.obj"
  image-type="3dmodel"
  material-url="model.mtl"
  debug-mode
  camera-position="0,1,5"
  camera-target="0,0,0"
  show-texture="true"
  fit-to-container>
</cc-swiper-slide>
```

A glTF model uses the same attributes:

```html
<cc-swiper-slide
  image-url="model.glb"
  image-type="3dmodel"
  caption="A stone monument"
  fit-to-container>
</cc-swiper-slide>
```

### 3D model formats

`image-type="3dmodel"` shows glTF 2.0 (`.glb` and `.gltf`) and OBJ models. All the 3D model attributes
(`fit-to-container`, `camera-position`, `camera-target`, `show-texture`, `debug-mode`), the viewer controls,
the "Texture" button, and automatic thumbnails work for both.

- **Format detection.** The extension of the URL path decides: `.glb` and `.gltf` are glTF, `.obj` is OBJ.
  The query string and the fragment are ignored, so signed URLs work. For a URL without a usable extension
  (an API URL, for example), Chuci reads the response and uses its `Content-Type`
  (`model/gltf-binary`, `model/gltf+json`) or its first bytes (`glTF` for GLB, `{` for glTF JSON). Anything
  else is read as OBJ, as before. Files with the extension of another 3D format (`.fbx`, `.stl`, `.ply`,
  and so on) fail with an "Unsupported 3D model format" error instead of being parsed as OBJ.
- **Files that a `.gltf` refers to** (`.bin` buffers and images) are read by relative path from the
  folder of the `.gltf` file. They follow the same CORS rules as the model, and the thumbnail path applies
  the same 64 MiB limit to each. If one of them cannot be read, the viewer shows an error that names it.
  A `.glb`, or a `.gltf` with `data:` URIs, needs no other file.
- **Lighting and color.** PBR materials are lit by an environment that Chuci generates in the browser (a
  small procedural room; no HDR file is fetched), with Khronos PBR Neutral tone mapping and sRGB output.
  OBJ models keep their previous lights and shading. An unlit material (`KHR_materials_unlit`) shows its
  base color as is.
- **Texture off.** `show-texture="false"` and the Texture button swap every material for a plain gray
  one and back, as for OBJ.
- **Animation.** A model that contains animation is shown in its stored (first) pose; clips are not played.
  Cameras and lights in the file are not used.
- **Compression.** Meshopt (`EXT_meshopt_compression`) is supported with the decoder that ships with
  three.js (a small WebAssembly module, loaded only for models that use it; it needs
  `'wasm-unsafe-eval'` in a Content Security Policy). Draco (`KHR_draco_mesh_compression`) and KTX2 / Basis
  textures (`KHR_texture_basisu` when required) are **not supported**: the viewer shows
  "Unsupported glTF compression: Draco" or "...: KTX2 ...". Their decoders are large WebAssembly modules that
  three.js normally downloads from a CDN, and Chuci does not fetch code from other sites. Re-export the
  model without Draco, or with Meshopt, or with PNG / JPEG textures.
- **Errors.** A missing file, a broken or truncated file, an unsupported version, and the cases above
  appear in the viewer's error message, as for OBJ. The 3D resources are released when the viewer closes,
  switches to another slide, or is closed while a model is still loading.
- **Loading.** The glTF reader is a separate chunk that is loaded only when a glTF model is opened or
  needs a thumbnail. Pages that show no glTF model do not download it.

### Gaussian splatting

```html
<cc-swiper-slide
  image-url="scene.splat"
  image-type="gaussian"
  debug-mode
  camera-position="0,0,10"
  camera-target="0,0,0">
</cc-swiper-slide>
```

### YouTube

```html
<cc-swiper-slide
  image-url="https://www.youtube.com/watch?v=VIDEO_ID"
  image-type="youtube">
</cc-swiper-slide>
```

The `youtube` type extracts a video ID from an HTTP or HTTPS URL on `youtube.com`,
`youtu.be`, or `youtube-nocookie.com` and converts it to an HTTPS embed URL.
If no valid ID can be extracted, the viewer shows its shared error panel and the
automatic thumbnail remains a media-type icon.

## Thumbnail Generation API

```typescript
generateThumbnail(
  item: MediaItem,
  opts?: { maxSize?: number; signal?: AbortSignal }
): Promise<Blob>
```

`generateThumbnail` uses the same initial scene setup as the viewer. It is
exported for browser-based authoring tools as well as for the carousel itself.
`maxSize` limits the longest side and defaults to 256 pixels. Pass an
`AbortSignal` to cancel loading and generation.

The following example runs in an authoring tool. Its `storeBlob` callback is
supplied by that tool and returns the URL of the stored image.

```javascript
import { generateThumbnail, readMediaItem } from '@c4h/chuci';

async function appendSlideWithThumbnail(swiper, slide, storeBlob, signal) {
  const blob = await generateThumbnail(readMediaItem(slide), {
    maxSize: 256,
    signal
  });
  const storedUrl = await storeBlob(blob);
  slide.setAttribute('thumbnail-url', storedUrl);
  swiper.append(slide); // Set the URL before inserting the slide.
}

const controller = new AbortController();
await appendSlideWithThumbnail(swiper, slide, storeBlob, controller.signal);
// To cancel an unfinished operation: controller.abort();
```

- `image` and `video` produce WebP. `panorama`, `3dmodel`, and `gaussian` produce PNG. `youtube` returns the public YouTube thumbnail Blob as fetched, without resizing it to `maxSize`; a URL without an extractable YouTube video ID rejects.
- Gaussian thumbnails use a 720 CSS-pixel reference height for the field of view, keeping the same framing at a given aspect ratio across `maxSize` values.
- Video thumbnails use the frame at 0.5 seconds, or the nearest available earlier frame for shorter videos.
- This is a browser API, not a Node-only API. Image and video generation requires `OffscreenCanvas` (images also require `createImageBitmap`). Panorama, 3D model, and Gaussian generation requires WebGL 2. YouTube thumbnail retrieval requires neither `OffscreenCanvas` nor WebGL.
- The media server must permit CORS whenever media pixels are fetched or copied to a canvas. This includes cross-origin images, video frames, textures, models, and splats. YouTube's public thumbnail must also be fetchable from the page.
- Gaussian generation loads Spark on demand, just like Gaussian viewing.

An explicit `thumbnail-url` takes precedence, followed by cached results from IndexedDB
(`chuci-thumbnails`). The carousel generates missing thumbnails one at a time for the
current slide and its immediate neighbors. Other slides become eligible as you navigate.
The cache key and fetch use the same absolute source and material URLs, resolved against
the document's base URL.

Thumbnail generation limits each fetched response to 64 MiB, including OBJ, MTL, glTF,
`.bin`, and texture responses. Over-limit sources keep the media-type icon and are never stored in
IndexedDB. If fetching a YouTube thumbnail fails because of CORS or a similar error,
the carousel can use the public image URL directly when a video ID is available.
Other failures leave the media-type icon in place. Failures are remembered for the
page lifetime.

## Content Security Policy

If the host page sets a CSP, add the source expressions needed by the features you use.

- Gaussian (Spark) uses `'wasm-unsafe-eval'` in `script-src` and `blob:` in `worker-src`. If creating the Blob worker throws, Spark tries a `data:` worker. Allow `data:` in `worker-src` only if you need that fallback.
- glTF models are read into `blob:` URLs before three.js decodes them: allow `blob:` in `connect-src` and `img-src`. Meshopt-compressed models also need `'wasm-unsafe-eval'` in `script-src`.
- Automatic thumbnails use `blob:` for generated images and `data:` for media-type icons in `img-src`. The panorama and model texture decoders also use Blob images. Video thumbnail generation uses `blob:` in `media-src`. The carousel also uses `data:` image masks for its navigation arrows.
- YouTube playback uses `frame-src https://www.youtube.com https://www.youtube-nocookie.com`. For YouTube thumbnails, allow `https://i.ytimg.com` in `connect-src` for the fetch and in `img-src` for the direct-image fallback.
- Allow the origins that serve the package and its lazy-loaded chunks in `script-src`, fetched media in `connect-src`, and directly loaded images and video in `img-src` and `media-src` respectively. Use the actual source scheme for any `blob:` or `data:` media you supply.
- The components insert inline `<style>` blocks in their shadow roots. Permit those blocks in `style-src-elem` (or `style-src` if it governs style elements), for example by allowing hashes that match the bundled style text.

## Viewer and Carousel Controls

| Input | 2D image | 3D model / Gaussian | 360° panorama |
|---|---|---|---|
| One-finger drag / left-mouse drag | Pan | Rotate around the target | Look around in the grab direction |
| Mouse wheel / pinch | Zoom around the pointer or fingers | Move closer or farther | Change the field of view |
| Two-finger drag / right-mouse drag | Pan | Pan parallel to the view | No action |
| Double-click / double-tap | Fit to screen | Reset the initial camera | Reset the initial direction |
| Buttons / keys | Zoom, fit to screen, rotate (`+` `-` `0` `L` `R`) | Reset (`0`) | Reset (`0`) |

The toolbar (media controls, "?" help, and close) is at the top right and
navigation buttons are at the left and right edges. A shared spinner and error
panel are used for all media. The help appears below the toolbar, aligned to
the right and kept clear of the navigation buttons; the debug panel appears
below the toolbar on the left.

## Caption and Indicator Rules

### Carousel

- The caption bar occupies space below the media rather than covering it.
- The caption is one line with overflow ellipsis; indicators are on the right.
- Two or more slides show the bar, even when the caption is empty.
- One slide shows the bar only when it has a caption.
- Two through eight slides show clickable dots. More than eight show `n / N`
  (five or more when the carousel is narrower than 480 px).
- `has-thumb` replaces dots or the counter with the thumbnail gallery.

### Viewer

- The caption wraps instead of being truncated. More than eight items (five or more on screens narrower than 480 px) use `n / N` instead of dots.
- The bar is shown when the viewer opens and after navigation.
- For overlaid viewer controls, content interaction hides the bar; without further interaction it also hides after 3 seconds. A tap without dragging or mouse movement shows it again. All viewer buttons fade to 0.6 opacity but remain usable. The bar does not hide while keyboard focus is inside it or the help is open. Resizing switches between dots and `n / N` again.
- Video viewers reserve space for the bar so it does not cover native playback controls.

## Styling

```css
cc-swiper {
  --cc-slider-theme-color: #007aff;
  --cc-slider-navigation-color: #007aff;
  --cc-slider-background: #000;
}

cc-viewer {
  --cc-viewer-z-index: 1000;
}
```

## See also

- [API index](README.md) — install / quick start / ecosystem
- [Main README](../../README.md) — install / quick start / ecosystem
