# Chuci Components

`@c4h/chuci` が提供する Web Components とブラウザ API。

## サポートされるメディアタイプ

- **image**: 通常の画像（JPEG・PNG・GIF など）。不明な `image-type` も `image` として扱う。
- **panorama**: three.js で描画する 360° 正距円筒画像。
- **youtube**: YouTube 動画。
- **video**: ブラウザ標準の再生操作を使う HTML5 動画（MP4・WebM など）。
- **3dmodel**: glTF / GLB モデル（`.glb`・`.gltf`）と OBJ モデル（MTL マテリアルを指定可能）。
- **gaussian**: 必要時に読み込む Spark で描画する Gaussian スプラッティングファイル。

カルーセルと画像ビューアは Chuci 自身が実装しており、Swiper.js・viewer.js・
gsplat・A-Frame は使用しません。

## コンポーネント

### `<cc-swiper>`

カルーセルのコンテナです。2 件以上でループし、常に 1 件ずつスナップします。
自動送りは 5 秒間隔で、このカルーセルのビューアを開いている間は停止し、
閉じるとビューアで最後に選んだ項目から再開します。マウスのポインタが上にある間と
キーボードのフォーカス（`:focus-visible`）が中にある間も止まり、OS で動きを減らす
設定にしていれば始まりません。左下の停止・再開ボタンでも止められます。マウスで
開いたビューアを閉じて戻ったフォーカスでは止まりません。

**属性:**

- `has-thumb`: 点の列の代わりにサムネイルギャラリーを表示。
- `autoplay`: 自動送りを有効化。
- `auto-thumbnail="false"`: `thumbnail-url` のないスライドで、保存済みサムネイルの
  読み出しと生成をしない（種類のアイコンを表示）。

**キーボードとアクセシビリティ:**

- カルーセルはフォーカスでき（利用側が `tabindex` を付けていなければ `tabindex="0"`）、
  `role="region"`・`aria-roledescription="carousel"` として伝わります。名前は
  `aria-label` で付けてください。なければ "Media carousel" を使います。
- 左右矢印キーで前後へ送ります。カルーセルそのもの、または今のスライドで Enter・
  Space を押すとビューアが開きます。スライドはタップ・クリックで開きます（押して
  離した後の click で開く）。縦横どちらかへ 8px を超えて動かした場合（スワイプや、
  地図の上での縦のドラッグ）は開きません。今のスライドとサムネイルは Tab で辿れ、
  サムネイルで Enter・Space を押すとそのスライドへ移ります。
- 今のスライドは読み上げ（aria-live="polite"）で知らせます。自動送り中は知らせません。
- 部品の中の pointer 系イベント（`pointerdown`・`pointermove`・`pointerup`・
  `pointercancel`）は外へ伝えず、スライドの上の `wheel` も伝えません（地図の
  ポップアップの中でスワイプしても地図が動かないように）。`click` とキー操作は
  通常どおり伝わります。

**プロパティ:**

- `index`（number）: 現在の 0 始まりのスライド番号。
- `items`（`MediaItem[]`）: スライドから読み取ったメディア項目。
- `slides`（`Element[]`）: 現在の `cc-swiper-slide` 子要素。
- `loop`（boolean）: 現在ループするかどうか。

**メソッド:**

- `goTo(index: number, opts?: { animate?: boolean })`: 0 始まりのスライド番号へ移動。
- `openViewer(index: number): Promise<void>`: 0 始まりのスライド番号で全画面ビューアを開く。
- `pauseAutoplay()`: 自動送りのタイマーを停止。
- `resumeAutoplay()`: `autoplay` 属性があり、ほかに止める理由（ポインタ・フォーカス・
  停止ボタン・動きを減らす設定・開いているビューア）がなければ自動送りを再開。

**イベント:**

- `cc-swiper-index-change`: スライド番号の変更後、または `goTo` の呼び出し後に発火。
  - `detail.index`: 現在の 0 始まりのスライド番号。

### `<cc-swiper-slide>`

1 件のメディアを定義します。同じ属性を表示とサムネイル生成の両方に使います。

| 属性 | 意味 |
|---|---|
| `image-url` | 元メディアの URL（必須）。 |
| `image-type` | `image`・`panorama`・`youtube`・`video`・`3dmodel`・`gaussian`（必須）。 |
| `thumbnail-url` | 明示するサムネイル URL。保存済み・生成済みのサムネイルより優先。 |
| `caption` | カルーセルとビューアに表示するキャプション。 |
| `material-url` | OBJ の `3dmodel` の MTL マテリアル URL。glTF は材質を自分で持つので無視します。 |
| `camera-position` | `3dmodel`・`gaussian` の初期カメラ位置（`"x,y,z"`）。 |
| `camera-target` | `3dmodel`・`gaussian` の初期注視点（`"x,y,z"`）。 |
| `show-texture` | 3D モデルのテクスチャ。属性がない・`"true"` なら表示、それ以外（`""`・`"false"` など）は非表示（1.0.3 と同じ）。ビューアを開いたときにも設定を反映。 |
| `fit-to-container` | 真偽属性。3D モデル全体を領域に収める（明示したカメラ位置・注視点を優先）。`video` では枠いっぱいまで拡大し、属性がなければ元の解像度より大きくしない。 |
| `debug-mode` | 真偽属性。共通のデバッグ欄を表示。3D メディアでは視点・読み込み状態なども表示。 |

`fit-to-container` と `debug-mode` は、値が空でも属性が存在すれば有効です。
Gaussian の `camera-position`・`camera-target` と、3D モデルの
`show-texture`・`fit-to-container` は、実際の表示へ反映されます。

### `<cc-viewer>`

すべてのメディアで共用する全画面ビューアです。`cc-swiper` が必要時に自動で
作成します。以前のメディア別 `cc-viewer-*` 要素は公開 API ではありません。

**プロパティ:**

- `index`（number）: 現在の 0 始まりの項目番号。

**メソッド:**

- `open(items: MediaItemInput[], index?: number, opts?: { loop?: boolean })`: メディア一覧を 0 始まりの番号で開く。各項目は `url` と `type` が必須で、ほかは省略可。配列以外（1.x の `open(url, type, attributes)` の形など）を渡すと `TypeError` を投げる。
- `close()`: ビューアを閉じ、可能な場合は元のフォーカスへ戻す。

**イベント:**

- `cc-viewer-index-change`: ビューアが別の項目へ移ったときに発火。
  - `detail.index`: 現在の 0 始まりの項目番号。
- `cc-viewer-close`: ビューアを閉じたときに発火。

番号変更イベントはどちらもバブルし、Shadow DOM の境界も越えます。スワイプに
よる前後移動はなく、ボタンとキーボードを使います。

ビューアはモーダルのダイアログ（`aria-modal="true"`）です。開いている間は Tab・
Shift+Tab がビューアの中で循環し、裏のページはスクロールしません。閉じると開いた
元の要素へフォーカスを戻します。

| キー | 操作 |
|---|---|
| 左・右矢印 | 前・次の項目 |
| Escape | 閉じる |
| `?` | 操作の説明を出す・隠す |
| `+`・`-` | 拡大・縮小（画像） |
| `0` | 画面に合わせる（画像。3D メディアでは視点を戻す） |
| `L`・`R` | 左・右へ 90° 回転（画像） |

画像ビューアは右上の操作列に、拡大・縮小・画面に合わせる・左回転・右回転のボタンも
出します（「?」・閉じるボタンと同じ列。狭い画面では折り返し、「?」と閉じるは
同じ段に並べる）。拡大も移動もしていない（全体を収めた）状態で回すと、回した後も
全体が収まる大きさに合わせ直します（横倒しの写真を起こして全体を見るため）。拡大や
移動をしてから回すと、画面の中心にある画像の点と見かけの大きさを保ちます（倍率の
上限・下限の範囲で）。説明の中の操作の言葉は、メディアごとに揃えます（例：3D は
「初期の視点に戻す」）。帯の中や画像の操作ボタンにフォーカスがあるときに帯が
隠れたり、ボタンや点が作り直されたりしても、フォーカスは同じ種類のボタン・点・
`n / N` の欄か、描画面へ移り、ページへは落ちません。「?」ボタンは、今のメディアで使えるポインタと
キーボードの操作を一覧で、「?」の下に出します。`?` キーで開いた説明を Esc で
閉じると、開く前のフォーカスへ戻ります。帯の中にキーボードのフォーカス
（`:focus-visible`）がある間と説明を開いている間は帯を隠さず、キーを押すか
フォーカスが動くと帯を出し直します。

### メディア項目の補助 API

`readMediaItem(element: Element): MediaItem` は、スライドを
`cc-viewer.open` と `generateThumbnail` が使うオブジェクトへ変換します。
`normalizeMediaItem(input: MediaItemInput): MediaItem` は省いた項目を既定値で
埋めます。TypeScript の `MediaItem`・`MediaItemInput`・`MediaType`・
`GenerateOptions` 型も `@c4h/chuci` から公開しています。

## 2.0 への移行

### HTML の要素だけを使う場合

既存の `cc-swiper`・`cc-swiper-slide` のマークアップに API の変更はありません。
共通の見た目に変わることと、依存・配置の変化を確認してください。Swiper.js・
viewer.js・gsplat・A-Frame の CDN はなくなり、three.js は同梱です。ESM ビルドでは
別チャンクを必要時に読み込めるよう、`dist/` の全ファイルを一緒に配置して
ください。three.js を使う部分（パノラマ・3D モデル・Gaussian と、その自動
サムネイル）は、その種類のスライドを最初に開くときに取得し、画像・動画・
YouTube だけのページは一切取得しません。Spark は Gaussian のスライド用のさらに
別のチャンクです。UMD・CDN ビルドは、すべてを内包する 1 ファイルです。

また、以前は表示に効かなかった属性を見直してください。Gaussian の
`camera-position`・`camera-target` と、3D モデルの `show-texture`・
`fit-to-container` が実際に効くようになりました。特に `fit-to-container` は真偽
属性なので、`fit-to-container="false"` と書いても属性が存在するため有効です。
無効にするには属性自体を外してください。

### JavaScript で直接ビューアを操作する場合

旧来の URL・種類・属性を渡す呼び出しをメディア項目の配列に変え、最初の番号を
別の引数として渡します。必須は `url` と `type` だけです。旧来の呼び出しは
`TypeError` になります。

```typescript
import type { MediaItemInput } from '@c4h/chuci';

// 旧
const swiper = document.querySelector('cc-swiper');
const viewer = document.querySelector('cc-viewer');
viewer.setSwiper(swiper);
viewer.open('photo.jpg', 'image', { caption: '写真' });
viewer.setCurrentSlideIndex(0);

// 新
const items: MediaItemInput[] = [
  { url: 'photo.jpg', type: 'image', caption: '写真' },
  { url: 'next.jpg', type: 'image', caption: '次の写真' }
];
viewer.open(items, 0, { loop: true });
```

`setSwiper`・`setCurrentSlideIndex` は削除されました。カルーセルと連携する場合は
`swiper.openViewer(index)` を呼び、`setSwiper` は不要です。直接操作するビューアの
番号は、`setCurrentSlideIndex` の代わりに `cc-viewer-index-change` の
`detail.index` で追跡します。

```javascript
await swiper.openViewer(1);

document.addEventListener('cc-viewer-index-change', (event) => {
  console.log(event.detail.index);
});
```

以前のメディア別 `cc-viewer-*` 要素はありません。直接操作にも単一の `cc-viewer`
を使います。

### ほかに確かめること

- **イベント。** メディア別ビューアが出していた `close`・`navigate-prev`・
  `navigate-next` は出ません。`cc-viewer-close` と `cc-viewer-index-change`
  （`detail.index`）を使ってください。
- **CSS 変数。** `--cc-viewer-z-index-each` と Swiper の `--swiper-*`
  （`--swiper-theme-color`・`--swiper-navigation-color`・`--swiper-navigation-size`
  など）は読みません。`--cc-viewer-z-index` と `--cc-slider-theme-color`・
  `--cc-slider-navigation-color` を使ってください。
- **スライダーの背景。** 白から黒（`#000`）に変わりました。白に戻すには
  `--cc-slider-background: white` を指定します。
- **サムネイルの自動生成。** `thumbnail-url` のないスライドは、生成したサムネイルを
  表示します。元メディアを fetch し（配信元に CORS の許可が要る）、IndexedDB の
  `chuci-thumbnails` に最大 50 MB 保存し、YouTube は `https://i.ytimg.com` から
  取得します。止めるには `cc-swiper` に `auto-thumbnail="false"` を付けます。
- **イベントの伝播。** `cc-swiper` は pointer 系のイベントを部品の外へ、`wheel` を
  スライドの外へ伝えません。外側の `pointerdown` などのリスナーには届きません。
  `click` とキー操作のリスナーはそのまま動きます。
- **アクセシビリティの属性。** `cc-swiper` は、利用側が付けていなければ
  `tabindex="0"`・`role="region"`・`aria-roledescription="carousel"`・
  `aria-label` を自分に付けます。
- **公開する型。** `CcViewerBase`・`CcViewerImage`・`CcViewerPanorama`・
  `CcViewerYoutube`・`CcViewerVideo`・`CcViewer3DModel`・`CcViewerGaussian` は
  公開しなくなりました。
- **大きさと動作環境。** three.js と Spark を内包するため、UMD は約 3.3 MB です
  （1.0.3 は約 0.90 MB）。ESM ビルドではこれらを別チャンクに分けるので、最初に
  読み込むファイルは約 0.09 MB（gzip で 26 kB）で、three.js のチャンク（約 0.98 MB、
  gzip で 0.2 MB）は、パノラマ・3D モデル・Gaussian のスライドを最初に開くとき、
  または自動サムネイルが要るときに取得します。パノラマの表示には WebGL 2 が要ります。
  three.js と Spark は `dependencies` に載せていません。
- **チャンクの読み込み。** チャンクは相対パスの `import()` で見つけるので、Vite・
  esbuild も、`dist/chuci.js` を読む `<script type="module">` も、設定なしで解決
  します。ほかのオリジンからは何も取得しません。webpack はチャンクを自分の方式で
  分け直すので、ほかの分割チャンクと同じく、束ねたものをモジュールのスクリプトで
  読むときは `output.publicPath` を `auto` ではなく明示してください。チャンクが届く前に閉じた・
  別のスライドへ移ったスライドは、何も描きません。チャンクを取得できないとき
  （オフライン・ファイルの欠落）は、ビューアに「Failed to load the panorama
  renderer」（ほかに「3D model renderer」「Gaussian splat renderer」）と理由を出し、
  `generateThumbnail` も同じ文で拒否します。次に開く・要求するときは、取得し直します。
- **`show-texture` と動画の `fit-to-container`** は 1.0.3 と同じ読み方です
  （上の属性の表を参照）。

## 使用例

### プログラムからカルーセルとビューアを操作

```javascript
import '@c4h/chuci';

const swiper = document.querySelector('cc-swiper');
swiper.goTo(1);
await swiper.openViewer(1);

swiper.addEventListener('cc-swiper-index-change', (event) => {
  console.log('カルーセルの番号:', event.detail.index);
});

document.addEventListener('cc-viewer-index-change', (event) => {
  console.log('ビューアの番号:', event.detail.index);
});

document.addEventListener('cc-viewer-close', () => {
  console.log('ビューアを閉じました');
});
```

### サムネイルギャラリーと自動送り

```html
<cc-swiper has-thumb autoplay>
  <cc-swiper-slide image-url="first.jpg" image-type="image" caption="最初"></cc-swiper-slide>
  <cc-swiper-slide image-url="second.jpg" image-type="image" caption="2 件目"></cc-swiper-slide>
</cc-swiper>
```

### 3D モデル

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

glTF モデルも同じ属性で指定します。

```html
<cc-swiper-slide
  image-url="model.glb"
  image-type="3dmodel"
  caption="石造物"
  fit-to-container>
</cc-swiper-slide>
```

### 3D モデルの形式

`image-type="3dmodel"` は glTF 2.0（`.glb`・`.gltf`）と OBJ を表示します。3D モデルの属性
（`fit-to-container`・`camera-position`・`camera-target`・`show-texture`・`debug-mode`）、ビューアの操作、
「Texture」ボタン、自動サムネイルは、どちらの形式でも同じように効きます。

- **形式の判別。** URL のパスの拡張子で決めます。`.glb`・`.gltf` は glTF、`.obj` は OBJ です。
  クエリ文字列とフラグメントは無視するので、署名付き URL でも効きます。拡張子のない URL
  （API の URL など）は、応答の `Content-Type`（`model/gltf-binary`・`model/gltf+json`）か先頭のバイト
  （GLB は `glTF`、glTF の JSON は `{`）で見分けます。どちらでもなければ、これまでどおり OBJ として読みます。
  別の 3D 形式の拡張子（`.fbx`・`.stl`・`.ply` など）は、OBJ として読まず「Unsupported 3D model format」の
  誤りを出します。
- **`.gltf` が参照するファイル**（`.bin` のバッファと画像）は、`.gltf` と同じフォルダからの相対パスで読みます。
  CORS の条件はモデル本体と同じで、サムネイルの生成では 1 件ごとに 64 MiB の上限が掛かります。
  どれか 1 つでも読めないと、そのファイル名を示す誤りをビューアに出します。`.glb` と、`data:` URI だけの
  `.gltf` は、ほかのファイルを要りません。
- **照明と色。** PBR の材質は、Chuci がブラウザ内で作る環境光（小さな室内を計算で作ったもの。HDR ファイルは
  取りに行きません）で照らし、トーンマップは Khronos PBR Neutral、出力は sRGB です。OBJ は従来の照明と
  陰影のままです。照明なしの材質（`KHR_materials_unlit`）は基本色をそのまま表示します。
- **テクスチャ OFF。** `show-texture="false"` と Texture ボタンは、OBJ と同じく、全材質を無地の灰色に
  替え、また戻します。
- **アニメーション。** アニメーションを持つモデルは、保存されている姿（最初の姿）で表示し、再生はしません。
  ファイルの中のカメラと光源は使いません。
- **圧縮。** Meshopt（`EXT_meshopt_compression`）は、three.js に同梱の復号器（小さな WebAssembly。使うモデル
  のときだけ読み込む。Content Security Policy には `'wasm-unsafe-eval'` が要る）で対応します。Draco
  （`KHR_draco_mesh_compression`）と KTX2 / Basis のテクスチャ（必須のとき）は**未対応**で、ビューアに
  「Unsupported glTF compression: Draco」「…: KTX2 …」と出します。これらの復号器は大きな WebAssembly で、
  three.js は通常 CDN から取得しますが、Chuci は他のサイトからコードを取得しません。Draco なし、または
  Meshopt、あるいは PNG・JPEG のテクスチャで出力し直してください。
- **誤り。** ファイルがない・壊れている・途中で切れている・版が未対応・上の圧縮、はいずれも OBJ と同じく
  ビューアの誤りの文として出ます。ビューアを閉じたとき、別のスライドへ移ったとき、読み込み中に閉じたときに、
  3D の資源は解放されます。
- **読み込み。** glTF の読み取り部は別の chunk で、glTF モデルを開く・サムネイルを作るときだけ読み込みます。
  glTF を表示しないページは、これを取得しません。

### Gaussian スプラッティング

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

`youtube` は `youtube.com`・`youtu.be`・`youtube-nocookie.com` の HTTP または
HTTPS URL から動画 ID を抽出し、HTTPS の埋め込み URL に変換します。有効な動画 ID を
抽出できない場合、ビューアは共通のエラー表示を出し、自動サムネイルは種類のアイコンのままです。

## サムネイル生成 API

```typescript
generateThumbnail(
  item: MediaItem,
  opts?: { maxSize?: number; signal?: AbortSignal }
): Promise<Blob>
```

`generateThumbnail` は、ビューアと同じ初期シーン設定を使います。カルーセル
自身だけでなく、ブラウザ上の作成ツールからも呼び出せます。`maxSize` は長辺の
上限で、既定は 256 ピクセルです。`AbortSignal` を渡すと読み込みと生成を中断
できます。

次は作成ツールで実行する例です。`storeBlob` は作成ツールが用意する関数で、
Blob を保存して、その画像の URL を返します。

```javascript
import { generateThumbnail, readMediaItem } from '@c4h/chuci';

async function appendSlideWithThumbnail(swiper, slide, storeBlob, signal) {
  const blob = await generateThumbnail(readMediaItem(slide), {
    maxSize: 256,
    signal
  });
  const storedUrl = await storeBlob(blob);
  slide.setAttribute('thumbnail-url', storedUrl);
  swiper.append(slide); // スライドを挿入する前に URL を設定する。
}

const controller = new AbortController();
await appendSlideWithThumbnail(swiper, slide, storeBlob, controller.signal);
// 未完了の処理を中断する場合: controller.abort();
```

- `image`・`video` は WebP、`panorama`・`3dmodel`・`gaussian` は PNG を出力します。`youtube` は公開サムネイルを取得したままの Blob で返し、`maxSize` への縮小はしません。YouTube の動画 ID を抽出できない URL では失敗します。
- Gaussian のサムネイルは CSS 高さ 720px を基準に画角を決め、同じ縦横比では `maxSize` を変えても構図が変わりません。
- 動画は 0.5 秒の位置を使い、短い動画ではその直前の利用可能なコマを使います。
- Node だけの環境ではなくブラウザ用 API です。画像・動画の生成には `OffscreenCanvas` が必要で、画像には `createImageBitmap` も必要です。パノラマ・3D モデル・Gaussian の生成には WebGL 2 が必要です。YouTube のサムネイル取得には `OffscreenCanvas`・WebGL のどちらも不要です。
- メディアのピクセルを fetch または canvas へ取り出す場合は、配信元の CORS 許可が必要です。別サイトの画像・動画フレーム・テクスチャ・モデル・スプラットが対象です。YouTube の公開サムネイルもページから取得できる必要があります。
- Gaussian の生成でも、表示と同じく必要時に Spark を読み込みます。

`thumbnail-url` を最優先し、指定がなければ IndexedDB（`chuci-thumbnails`）の保存済み画像を使います。
生成するのは現在表示中のスライドと前後 1 枚で、現在のスライドから 1 件ずつ処理します。
他のスライドは表示位置の近くに移ったときに生成します。鍵と取得には、文書の基準 URL で解決した
絶対 URL（`image-url`・`material-url`）を使います。

生成時に取得する元データは、OBJ・MTL・glTF・`.bin`・テクスチャを含めて応答 1 件につき 64 MiB までです。
上限を超えると種類のアイコンのままとし、IndexedDB には保存しません。
YouTube の公開サムネイルを CORS などで取得できない場合は、有効な動画 ID があれば公開画像 URL を直接使います。
その他の失敗時は種類のアイコンのままとし、失敗はページを開いている間だけ記憶します。

## Content Security Policy

ホストページに CSP を設定する場合は、使う機能に応じて次の許可を追加してください。

- Gaussian（Spark）には `script-src` の `'wasm-unsafe-eval'` と `worker-src` の `blob:` が必要です。Blob の Worker 作成時に例外が起きると、Spark は `data:` の Worker を試します。このフォールバックを使う場合は `worker-src` に `data:` も許可してください。
- glTF モデルは、three.js が復号する前に `blob:` URL へ読み込みます。`connect-src` と `img-src` に `blob:` を許可してください。Meshopt 圧縮のモデルには `script-src` の `'wasm-unsafe-eval'` も要ります。
- サムネイルの自動生成では、`img-src` の `blob:` を生成した画像に、`data:` を種類のアイコンに使います。パノラマやモデルのテクスチャを読み込む際にも Blob 画像を使います。動画サムネイルの生成には `media-src` の `blob:` が必要です。 カルーセルの前後ボタンも `img-src` の `data:` を使います。
- YouTube の再生には `frame-src https://www.youtube.com https://www.youtube-nocookie.com` が必要です。YouTube の公開サムネイルを取得するため `connect-src` に、画像として直接表示するフォールバックのため `img-src` に `https://i.ytimg.com` を許可してください。
- パッケージと遅延読み込みチャンクの配信元は `script-src`、fetch するメディアの配信元は `connect-src` に許可してください。直接表示する画像・動画の配信元はそれぞれ `img-src`・`media-src` に許可してください。`blob:` や `data:` のメディアを指定する場合も、実際に使うスキームを許可してください。
- コンポーネントは Shadow DOM にインラインの `<style>` を挿入します。`style-src-elem`（指定しない場合は `style-src`）で、配布物中のスタイル本文に対応するハッシュを指定するなどして、このスタイルを許可してください。

## カルーセルとビューアの操作

| 操作 | 2D 画像 | 3D モデル・Gaussian | 360° パノラマ |
|---|---|---|---|
| 1 本指ドラッグ・左ドラッグ | 移動 | 注視点の周りを回転 | 掴んで動かす向きに見回す |
| ホイール・ピンチ | カーソル・指の位置を中心に拡大縮小 | 寄る・引く | 視野角を変更 |
| 2 本指ドラッグ・右ドラッグ | 移動 | 画面に平行に移動 | 操作なし |
| ダブルクリック・ダブルタップ | 画面に合わせる | 初期カメラに戻る | 初期の向きに戻る |
| ボタン・キー | 拡大縮小・画面に合わせる・回転（`+` `-` `0` `L` `R`） | 視点を戻す（`0`） | 向きを戻す（`0`） |

操作列（メディアの操作・「?」・閉じる）は右上、前後ボタンは左右の端にあります。
読み込み中のスピナーとエラー欄は全メディアで共通です。説明は操作列の下に右寄せで
（前後ボタンの列には入らない幅で）、`debug-mode` のデバッグ欄は操作列の下の左に
表示します。

## キャプションとインジケーターの規則

### カルーセル

- キャプションの帯はメディアに重ねず、下に場所を取ります。
- キャプションは 1 行で、はみ出した部分を省略記号にします。インジケーターは右側です。
- 2 件以上では、キャプションが空でも帯を表示します。
- 1 件だけの場合は、キャプションがあるときだけ帯を表示します。
- 2〜8 件は押せる点の列、8 件を超える場合は `n / N` を表示します（カルーセルの幅が 480px 未満なら 5 件以上のとき）。
- `has-thumb` の場合は、点の列・数字の代わりにサムネイルギャラリーを使います。

### ビューア

- キャプションは省略せずに折り返します。8 件を超える場合（幅 480px 未満の画面では 5 件以上の場合）は点の列の代わりに `n / N` を使います。
- 開いたときと前後へ移ったときに帯を表示します。
- コンテンツに重ねる操作帯では、コンテンツへの操作で帯を隠します。操作がない場合も 3 秒後に隠します。ドラッグを伴わないタップまたはマウスの移動で再表示します。ビューアのボタンはすべて不透明度 0.6 まで薄くなりますが操作できます。帯の中にキーボードのフォーカスがある間と説明を開いている間は帯を隠しません。幅が変わると点と `n / N` を切り替え直します。
- 動画ビューアでは、帯がブラウザ標準の再生操作に重ならないよう場所を確保します。

## スタイリング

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

## 関連

- [API インデックス](README.ja.md) — インストール / クイックスタート / エコシステム
- [メイン README](../../README.ja.md) — インストール / クイックスタート / エコシステム
