<!-- SECTION 1: Header (badges, title) -->
<h1 align="center">Chuci</h1>

<p align="center">
  <a href="https://github.com/code4history/Chuci/actions/workflows/ci.yml"><img src="https://github.com/code4history/Chuci/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/@c4h/chuci" alt="License" /></a>
</p>

<!-- SECTION 2: Elevator Pitch -->
## Chuci について

Chuci は [Quyuan](https://github.com/code4history/Quyuan) から抽出されたスタンドアロンのマルチメディアスワイパー・ビューア Web Components ライブラリです。
フレームワークに依存せず、タッチ対応のカルーセルとマルチメディアビューア（画像・パノラマ・動画・YouTube・3Dモデル・Gaussian スプラット）を提供します。
プロジェクト名は、中国古代の詩集
[楚辞 (Chuci)](https://en.wikipedia.org/wiki/Chu_Ci) に由来しています。

Chuci は MIT License のオープンソースソフトウェアです。

<!-- SECTION 3: Language switch link -->
**[英語版はこちら / Read this document in English](README.md)**

<!-- SECTION 4: Key Features -->
## 主な特徴

- フレームワーク非依存: 純粋な Web Components・任意のフレームワークやバニラ JS で動作
- 自前実装のタッチ対応カルーセル（ループ・自動送り・キーボード・ポインター操作）
- 複数メディアタイプ: 画像・パノラマ・動画・YouTube・3Dモデル（glTF / GLB・OBJ）・Gaussian スプラット
- 統一した全画面ビューア（画像・動画の自前表示、three.js による描画、Gaussian には Spark を使用）
- 元メディアから自動生成し、IndexedDB に保存するサムネイル
- three.js と Spark を同梱（フレームワークや Lit のランタイムは不要）
- 完全な TypeScript 型定義

<!-- SECTION 5: Quick Start -->
## クイックスタート

<!-- release-pinned:start -->
> **現在のリリース: `1.0.3`**。このブロックは本リポジトリで唯一
> リリース版数を持つ場所です。ブロックの外はすべて 1.0 正式版を前提に
> 書かれています。
> npm: [`@c4h/chuci`](https://www.npmjs.com/package/@c4h/chuci)
> [![npm](https://img.shields.io/npm/v/@c4h/chuci)](https://www.npmjs.com/package/@c4h/chuci)

### インストール

```bash
# pnpm（推奨）
pnpm add @c4h/chuci

# npm
npm install @c4h/chuci
```

### 最小利用例

```html
<cc-swiper>
  <cc-swiper-slide
    thumbnail-url="thumb1.jpg"
    image-url="full1.jpg"
    image-type="image"
    caption="最初の画像">
  </cc-swiper-slide>
  <cc-swiper-slide
    thumbnail-url="thumb2.jpg"
    image-url="full2.jpg"
    image-type="image"
    caption="2番目の画像">
  </cc-swiper-slide>
</cc-swiper>

<script type="module">
  import '@c4h/chuci'
</script>
```

### CDN（jsDelivr）

```html
<script src="https://cdn.jsdelivr.net/npm/@c4h/chuci@1.0.3/dist/chuci.umd.js"></script>
<script>
  // コンポーネントはグローバルに Chuci として利用可能
  // HTML で直接カスタム要素を使用できます
</script>
```

### API リファレンス

- **API シグネチャ**（リリース依存）: [`docs/api/`](docs/api/) を参照

### 開発

#### 準備
リポジトリをクローンし、依存関係をインストールします。

```bash
git clone https://github.com/code4history/Chuci.git
cd Chuci
pnpm install
```

#### 開発サーバー

```bash
pnpm run dev
```

#### ビルド

```bash
pnpm run build
```

#### テスト

```bash
pnpm test
```
<!-- release-pinned:end -->

<!-- SECTION 6: Prerequisites -->
## 動作環境

> ランタイム要件（特定のリリースに紐づく値）。

- 開発時: Node.js `22` または `24`（CI で試験している版）と pnpm 12 系（推奨・CI も 12 系に固定している）。
- 全コンポーネント: Web Components（Custom Elements・Shadow DOM）をサポートするブラウザ。
- パノラマ・3D モデル・Gaussian の表示とサムネイル生成: WebGL 2。
- 画像・動画のサムネイル生成: `OffscreenCanvas`。画像では `createImageBitmap` も使用。
- YouTube のサムネイル取得: `fetch`。`OffscreenCanvas`・WebGL は不要。
- サムネイルの永続キャッシュ: IndexedDB。利用できない場合も、閲覧とメモリ内サムネイルは動作。

<!-- SECTION 7: Dependencies -->
## Content Security Policy

ホストページに CSP を設定する場合は、使う機能に応じて次の許可を追加してください。

- Gaussian（Spark）には `script-src` の `'wasm-unsafe-eval'` と `worker-src` の `blob:` が必要です。Blob の Worker 作成時に例外が起きると、Spark は `data:` の Worker を試します。このフォールバックを使う場合は `worker-src` に `data:` も許可してください。
- サムネイルの自動生成では、`img-src` の `blob:` を生成した画像に、`data:` を種類のアイコンに使います。パノラマやモデルのテクスチャを読み込む際にも Blob 画像を使います。動画サムネイルの生成には `media-src` の `blob:` が必要です。 カルーセルの前後ボタンも `img-src` の `data:` を使います。
- YouTube の再生には `frame-src https://www.youtube.com https://www.youtube-nocookie.com` が必要です。YouTube の公開サムネイルを取得するため `connect-src` に、画像として直接表示するフォールバックのため `img-src` に `https://i.ytimg.com` を許可してください。
- パッケージと遅延読み込みチャンクの配信元は `script-src`、fetch するメディアの配信元は `connect-src` に許可してください。直接表示する画像・動画の配信元はそれぞれ `img-src`・`media-src` に許可してください。`blob:` や `data:` のメディアを指定する場合も、実際に使うスキームを許可してください。
- コンポーネントは Shadow DOM にインラインの `<style>` を挿入します。`style-src-elem`（指定しない場合は `style-src`）で、配布物中のスタイル本文に対応するハッシュを指定するなどして、このスタイルを許可してください。

## 同梱する依存ライブラリ

Chuci はカルーセルとビューアを自前で実装し、three.js と Spark を同梱します。
Swiper.js・viewer.js・gsplat・A-Frame は使用しません。ESM ビルドでは、three.js を
使う部分（パノラマ・3D モデル・Gaussian と、その自動サムネイル）が別チャンクに
分かれ、その種類のスライドを最初に開くとき、またはサムネイルが要るときに読み
込まれます。画像・動画・YouTube だけのページはこれらを一切取得せず、読み込む
ファイルは約 0.09 MB（gzip で 26 kB）です（以前は 1.1 MB、gzip で 240 kB）。
Spark はさらに別のチャンクで、Gaussian のスライドのときだけ取得します。配布時は
`dist/` 内のすべてのファイルを一緒に配置してください。チャンクは相対パスの
`import()` で見つけるので、Vite・esbuild や、`<script type="module">` で
`dist/chuci.js` を読む場合は、設定なしで解決します（webpack はチャンクを自分の
方式で分け直すので、束ねたものをモジュールのスクリプトで読むときは、ほかの分割
チャンクと同じく `output.publicPath` の指定が要ります）。チャンクを取得できないとき
（オフライン・ファイルの欠落）は、ビューアに「Failed to load the ... renderer」と
理由を出し、次にそのスライドを開くときに取得し直します。UMD・CDN ビルドは
three.js と Spark を 1 ファイルに内包し、ほかのファイルを読み込みません。

<!-- SECTION 8: Ecosystem / Related Repositories -->
## エコシステム

Chuci は [Code for History](https://github.com/code4history) が運営する
Maplat エコシステムの一部です。全容は下記エコシステム図を参照してください。

📖 **エコシステム図** — *（図は現在外部非公開の計画リポジトリにあります。
公開ビューアからは下記の姉妹リポジトリ表で代替します）*

### 姉妹リポジトリ

| リポジトリ | ライセンス | npm | 役割 |
|---|---|---|---|
| [Maplat](https://github.com/code4history/Maplat) | Apache 2.0 | `@maplat/ui` | メインビューア |
| [MaplatCore](https://github.com/code4history/MaplatCore) | Apache 2.0 | `@maplat/core` | コアライブラリ |
| [MaplatTin](https://github.com/code4history/MaplatTin) | Apache 2.0 | `@maplat/tin` | TIN 変換 |
| [MaplatTransform](https://github.com/code4history/MaplatTransform) | Apache 2.0 | `@maplat/transform` | 座標変換 |
| [MaplatEditor](https://github.com/code4history/MaplatEditor) | Apache 2.0 | — | データ作成ツール（デスクトップ） |
| [Chuci](https://github.com/code4history/Chuci) | MIT | `@c4h/chuci` | マルチメディアスワイパー/ビューア Web Components |
| [Quyuan](https://github.com/code4history/Quyuan) | MIT | `@c4h/quyuan` | GeoJSON テンプレートエンジン＋マルチメディアビューア Web Components |
| [Weiwudi](https://github.com/code4history/Weiwudi) | MIT | `@c4h/weiwudi` | タイルキャッシュ用 Service Worker |

> MaplatEditor は上記ビューアライブラリが描画する地図・POI を作成する
> データ作成ツールです。Maplat エコシステムはエンドツーエンド:
> MaplatEditor で作成し、いずれかのビューアライブラリで公開、という流れになります。

<!-- SECTION 9: Nayuta links -->
<!-- MIT ライセンスのリポジトリ（Weiwudi / Quyuan / Chuci）へは那由多社リンクを置きません。 -->

<!-- SECTION 10: License -->
## License

MIT License — 詳細は [LICENSE](LICENSE) を参照。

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
<!-- Chuci には Contributors / Sponsors 節はありません。 -->

---

## 1.x から 2.0 への移行

2.0 は破壊的変更を含みます。変更の一覧は [CHANGELOG](CHANGELOG.md)、手順とコード例は [`docs/api/chuci.ja.md` の「2.0 への移行」](docs/api/chuci.ja.md#20-への移行) にあります。

- `cc-swiper`・`cc-swiper-slide` を HTML に書くだけの使い方は、マークアップを変えずに動きます。配布物は `dist/` の全ファイルを一緒に配置してください（ESM ビルドは three.js と Spark の部分を別チャンクにし、パノラマ・3D モデル・Gaussian のスライドが要るときだけ読み込みます）。
- メディア別の `cc-viewer-*` 要素は削除しました。`cc-viewer` に置き換えてください。
- JavaScript から `cc-viewer.open(url, type, attributes)`・`setSwiper`・`setCurrentSlideIndex`・`cc-swiper.slider`・`slidechange` を使っている場合は、`open(items, index, { loop })`・`openViewer(index)`・`cc-swiper-index-change`・`cc-viewer-index-change` に書き換えてください。
- `youtube` 種別は YouTube の動画だけを表示します。YouTube 以外のページを指定していたスライドはエラー表示になります。
- Gaussian の `camera-position`・`camera-target`、3D モデルの `show-texture`・`fit-to-container` が実際に効くようになりました。効いていなかった属性を書いているデータは見え方を確かめてください。
- CSP を設定しているページは、上の「Content Security Policy」の許可を追加してください。
- ビューアは `close`・`navigate-prev`・`navigate-next` を出しません。`cc-viewer-close`・`cc-viewer-index-change` を使ってください。
- CSS 変数 `--cc-viewer-z-index-each` と `--swiper-*` は読みません。`--cc-viewer-z-index`・`--cc-slider-theme-color`・`--cc-slider-navigation-color` を使ってください。
- スライダーの背景は黒（`#000`）になりました。白に戻すには `--cc-slider-background: white` を指定します。
- カルーセルは Swiper ではなく Chuci 自身の実装です。スライドの移動の時間、指に追従する動き、ページ表示の点の見た目は 1.x と変わることがあります。`swiper` への依存は無くなりました。
- `thumbnail-url` のないスライドはサムネイルを自動で作ります（元メディアを fetch し、IndexedDB に最大 50 MB 保存し、YouTube は `i.ytimg.com` から取得）。止めるには `cc-swiper` に `auto-thumbnail="false"` を付けます。
- `cc-swiper` は pointer 系のイベント（`pointerdown` など）を部品の外へ、`wheel` をスライドの外へ伝えません。`click` とキー操作は外側のリスナーに届きます。
- `cc-swiper` は、利用側が付けていなければ `tabindex`・`role="region"`・`aria-roledescription`・`aria-label` を自分に付けます。
- `CcViewerBase`・`CcViewerImage`・…・`CcViewerGaussian` のクラスは公開しなくなりました。
- three.js と Spark を内包するため UMD は約 3.3 MB です（1.0.3 は約 0.90 MB）。パノラマの表示には WebGL 2 が要ります。
- `show-texture` と動画の `fit-to-container` は 1.0.3 と同じ読み方です。

## Quyuan からの移行

元の Quyuan 実装から移行する場合:

1. インポートを `quyuan` から `@c4h/chuci` に変更
2. コンポーネント名は同じまま（`cc-swiper`・`cc-swiper-slide` 等）
3. 3Dモデルの URL はパイプ区切り形式を使用しなくなりました:
   ```html
   <!-- 旧 -->
   <cc-swiper-slide image-url="model.obj|model.mtl" ...>

   <!-- 新 -->
   <cc-swiper-slide image-url="model.obj" material-url="model.mtl" ...>
   ```

## クレジット

Code for History による [Quyuan](https://github.com/code4history/Quyuan) から抽出。
