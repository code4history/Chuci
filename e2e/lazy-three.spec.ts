import { mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { build } from 'vite';
import { makePng } from '../tests/helpers/gltf-fixtures';

// three.js is loaded when the first panorama, 3D model or Gaussian slide needs it (and by the
// thumbnail generator for those slides). These tests run against the built dist/, served from a
// nested folder of another origin, as a CDN would: chunks must resolve relative to chuci.js.

const SHOTS = process.env.CHUCI_SHOTS_DIR;
const BASE = 'https://cdn.example.test/pkg/v2/';
const DIST = resolve(process.env.CHUCI_DIST ?? 'dist');
const THREE_MARK = 'THREE.WebGLRenderer';
const OBJ = 'v 0 0 0\nv 2 0 0\nv 0 2 0\nv 0 0 2\nf 1 2 3\nf 1 3 4\nf 1 4 2\nf 2 4 3';

const gradient = (width: number, height: number) => {
  const pixels = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) pixels.set([x * 255 / width, y * 255 / height, 160, 255], (y * width + x) * 4);
  }
  return makePng(width, height, pixels);
};
const ASSETS: Record<string, { body: Uint8Array | string; type: string }> = {
  'photo.png': { body: gradient(64, 40), type: 'image/png' },
  'pano.png': { body: gradient(128, 64), type: 'image/png' },
  'cube.obj': { body: OBJ, type: 'text/plain' },
};

const distJs = (dir = DIST) => readdirSync(dir).filter((name) => name.endsWith('.js'));

/** The files a browser fetches before anything runs: the entry and its static imports, recursively. */
function staticClosure(dir: string, entry: string): string[] {
  const seen = new Set<string>();
  const visit = (name: string) => {
    if (seen.has(name)) return;
    seen.add(name);
    const text = readFileSync(join(dir, name), 'utf8');
    for (const match of text.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g)) visit(match[1]);
  };
  visit(entry);
  return [...seen];
}

type Delays = Record<string, number>;

/** Serve `dir` (a built dist/ or a bundled consumer) and the test assets under a nested folder. */
async function serve(page: Page, html: string, opts: { dir?: string; prefix?: string; delay?: Delays; failOnce?: string[] } = {}) {
  const { dir = DIST, prefix = 'dist/', delay = {}, failOnce = [] } = opts;
  const requested: string[] = [];
  const failed = new Set<string>();
  await page.route('https://cdn.example.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace('/pkg/v2/', '');
    if (path === 'page.html') return route.fulfill({ contentType: 'text/html', body: html });
    if (path.startsWith('media/')) {
      const asset = ASSETS[path.slice(6)];
      if (!asset) return route.fulfill({ status: 404, body: 'no' });
      return route.fulfill({ contentType: asset.type, body: Buffer.from(asset.body), headers: { 'Access-Control-Allow-Origin': '*' } });
    }
    const name = path.startsWith(prefix) ? path.slice(prefix.length) : '';
    if (!name || !readdirSync(dir, { recursive: true }).map(String).includes(name)) return route.fulfill({ status: 404, body: 'no' });
    requested.push(name);
    const pattern = failOnce.find((p) => name.startsWith(p));
    if (pattern && !failed.has(pattern)) {
      failed.add(pattern);
      return route.abort('internetdisconnected');
    }
    const wait = Object.entries(delay).find(([p]) => name.startsWith(p))?.[1];
    if (wait) await new Promise((r) => setTimeout(r, wait));
    return route.fulfill({
      contentType: name.endsWith('.js') ? 'text/javascript' : 'application/octet-stream',
      body: readFileSync(join(dir, name)),
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });
  return requested;
}

const page = (body: string, script = 'import "./dist/chuci.js";') =>
  `<!doctype html><meta charset="utf-8"><style>cc-swiper{display:block;width:320px;height:200px}</style>${body}<script type="module">${script} window.ready = true;</script>`;

const VIEWER = '<cc-viewer id="viewer"></cc-viewer>';

async function start(p: Page) {
  await p.goto(`${BASE}page.html`);
  await p.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true, null, { timeout: 90_000 });
}

function openItems(p: Page, items: unknown[], index = 0) {
  return p.evaluate(([list, at]) => (document.querySelector('#viewer') as unknown as { open(items: unknown[], index: number): void }).open(list as unknown[], at as number), [items, index] as const);
}

const shoot = async (p: Page, name: string) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png` }); };
const settled = (p: Page) => expect(p.locator('cc-viewer .spinner')).toBeHidden({ timeout: 90_000 });
const frames = (p: Page) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/** Count the WebGL contexts the page asks for, to see that nothing is drawn after a slide was left. */
async function countWebGl(p: Page) {
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    const w = window as unknown as { glContexts: number };
    w.glContexts = 0;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) w.glContexts++;
      return (original as (...args: unknown[]) => unknown).call(this, type, ...rest) as never;
    } as typeof original;
  });
}
const glContexts = (p: Page) => p.evaluate(() => (window as unknown as { glContexts: number }).glContexts);

const entryChunks = staticClosure(DIST, 'chuci.js');
const threeChunks = distJs().filter((name) => name !== 'chuci.umd.js' && readFileSync(join(DIST, name), 'utf8').includes(THREE_MARK));

test.describe('three.js is loaded on first use', () => {
  test.use({ viewport: { width: 640, height: 480 } });
  test.setTimeout(240_000);

  test('the files of the entry hold no three.js, and no import type became a real import', () => {
    expect(threeChunks.length).toBeGreaterThan(0);
    expect(entryChunks).toContain('chuci.js');
    for (const name of entryChunks) {
      const text = readFileSync(join(DIST, name), 'utf8');
      expect(text, name).not.toContain(THREE_MARK);
      expect(text, `${name} reads a renderer module statically`).not.toMatch(/from\s*["']\.\/(?:three|model-renderer|panorama-renderer|three-stage|gaussian-renderer|gltf-model)[-.]/);
    }
    for (const name of threeChunks) expect(entryChunks, name).not.toContain(name);
  });

  test('a page of images, a video and a YouTube link fetches no chunk that holds three.js', async ({ page: p }) => {
    const html = page(`${VIEWER}
      <cc-swiper id="swiper" has-thumb>
        <cc-swiper-slide image-type="image" caption="A" image-url="./media/photo.png"></cc-swiper-slide>
        <cc-swiper-slide image-type="video" caption="B" image-url="./media/clip.mp4"></cc-swiper-slide>
        <cc-swiper-slide image-type="youtube" caption="C" image-url="https://www.youtube.com/watch?v=aqz-KE-bpKQ"></cc-swiper-slide>
      </cc-swiper>`);
    const requested = await serve(p, html);
    await p.route('https://i.ytimg.com/**', (route) => route.fulfill({ contentType: 'image/png', body: Buffer.from(ASSETS['photo.png'].body as Uint8Array) }));
    await p.route('https://www.youtube.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<p>frame</p>' }));
    await start(p);
    await openItems(p, [{ url: './media/photo.png', type: 'image' }, { url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', type: 'youtube' }]);
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
    await p.keyboard.press('ArrowRight');
    await settled(p);
    // The slider asks for automatic thumbnails of the three slides; wait until it is done with them.
    await expect.poll(() => p.locator('cc-swiper img.viewer[data-image-type="image"]').first().getAttribute('src'), { timeout: 30_000 }).toMatch(/^blob:/);
    await frames(p);
    const js = requested.filter((name) => name.endsWith('.js'));
    expect(js.sort()).toEqual([...entryChunks].sort());
    expect(js.filter((name) => threeChunks.includes(name))).toEqual([]);
  });

  test('a panorama and a 3D model load the three.js chunks once, however many times they are opened', async ({ page: p }) => {
    const html = page(VIEWER);
    const requested = await serve(p, html);
    await start(p);
    // Loading the package fetches the entry and its static imports, and nothing else.
    expect([...requested].sort()).toEqual([...entryChunks].sort());

    const panorama = { url: './media/pano.png', type: 'panorama' };
    const model = { url: './media/cube.obj', type: '3dmodel' };
    await openItems(p, [panorama, model, panorama]);
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
    await expect(p.locator('cc-viewer canvas')).toHaveCount(1);
    await frames(p);
    await shoot(p, 'lazy-panorama');
    await p.keyboard.press('ArrowRight');
    await settled(p);
    await expect(p.locator('cc-viewer canvas')).toHaveCount(1);
    await frames(p);
    await shoot(p, 'lazy-model');
    await p.keyboard.press('ArrowRight');
    await settled(p);
    await p.evaluate(() => (document.querySelector('#viewer') as unknown as { close(): void }).close());
    await openItems(p, [model]);
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();

    const loaded = requested.filter((name) => name.endsWith('.js') && !entryChunks.includes(name));
    expect(new Set(loaded).size).toBe(loaded.length);
    expect(loaded.some((name) => name.startsWith('panorama-renderer'))).toBe(true);
    expect(loaded.some((name) => name.startsWith('model-renderer'))).toBe(true);
    expect(loaded.some((name) => threeChunks.includes(name))).toBe(true);
    // Not the Gaussian or glTF parts: they are for other media.
    expect(loaded.filter((name) => /^(gaussian|gltf|meshopt)/.test(name))).toEqual([]);
  });

  test('a chunk that cannot be fetched fails in the viewer with a reason, and the next open loads it again', async ({ page: p }) => {
    const html = page(VIEWER);
    await serve(p, html, { failOnce: ['model-renderer'] });
    await start(p);
    await openItems(p, [{ url: './media/cube.obj', type: '3dmodel' }]);
    await expect(p.locator('cc-viewer .viewer-error')).toContainText('Failed to load the 3D model renderer', { timeout: 30_000 });
    await expect(p.locator('cc-viewer canvas')).toHaveCount(0);
    await shoot(p, 'lazy-chunk-failed');
    await p.evaluate(() => (document.querySelector('#viewer') as unknown as { close(): void }).close());
    await openItems(p, [{ url: './media/cube.obj', type: '3dmodel' }]);
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
    await expect(p.locator('cc-viewer canvas')).toHaveCount(1);
    await frames(p);
    await shoot(p, 'lazy-chunk-retried');
  });

  test('leaving a slide while its chunk is on the way leaves no renderer behind', async ({ page: p }) => {
    await countWebGl(p);
    const html = page(VIEWER);
    const requested = await serve(p, html, { delay: { 'panorama-renderer': 1500, 'model-renderer': 1500 } });
    await start(p);
    const panorama = { url: './media/pano.png', type: 'panorama' };
    const model = { url: './media/cube.obj', type: '3dmodel' };
    // Closing the viewer.
    await openItems(p, [panorama]);
    await expect(p.locator('cc-viewer .spinner')).toBeVisible();
    await p.evaluate(() => (document.querySelector('#viewer') as unknown as { close(): void }).close());
    // Moving on to an image.
    await openItems(p, [model, { url: './media/photo.png', type: 'image' }]);
    await expect(p.locator('cc-viewer .spinner')).toBeVisible();
    await p.keyboard.press('ArrowRight');
    await settled(p);
    await expect.poll(() => requested.some((name) => name.startsWith('model-renderer')), { timeout: 30_000 }).toBe(true);
    // Let both late chunks arrive and run.
    await p.waitForTimeout(3000);
    await frames(p);
    expect(await glContexts(p)).toBe(0);
    await expect(p.locator('cc-viewer canvas')).toHaveCount(0);
    // The counter does see a real renderer.
    await openItems(p, [panorama]);
    await settled(p);
    expect(await glContexts(p)).toBeGreaterThan(0);
  });

  test('automatic thumbnails of a panorama and a 3D model still appear', async ({ page: p }) => {
    const html = page(`<cc-swiper id="swiper" has-thumb>
        <cc-swiper-slide image-type="panorama" caption="P" image-url="./media/pano.png"></cc-swiper-slide>
        <cc-swiper-slide image-type="3dmodel" caption="M" image-url="./media/cube.obj"></cc-swiper-slide>
      </cc-swiper>`);
    const requested = await serve(p, html);
    await start(p);
    for (const type of ['panorama', '3dmodel']) {
      await expect.poll(() => p.locator(`cc-swiper img.viewer[data-image-type="${type}"]`).getAttribute('src'), { timeout: 120_000 }).toMatch(/^blob:/);
    }
    expect(requested.some((name) => threeChunks.includes(name))).toBe(true);
  });

  test('the UMD build is one file and still opens a panorama', async ({ page: p }) => {
    const html = `<!doctype html><meta charset="utf-8"><cc-viewer id="viewer"></cc-viewer><script src="./dist/chuci.umd.js"></script><script>window.ready = true;</script>`;
    const requested = await serve(p, html);
    await start(p);
    await openItems(p, [{ url: './media/pano.png', type: 'panorama' }, { url: './media/cube.obj', type: '3dmodel' }]);
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
    await expect(p.locator('cc-viewer canvas')).toHaveCount(1);
    await p.keyboard.press('ArrowRight');
    await settled(p);
    await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
    expect(requested).toEqual(['chuci.umd.js']);
  });

  test('a page bundled with Vite resolves the chunks, and loads three.js only for a panorama', async ({ page: p }) => {
    const root = mkdtempSync(join(tmpdir(), 'chuci-consumer-'));
    try {
      mkdirSync(join(root, 'src'));
      writeFileSync(join(root, 'index.html'), '<!doctype html><cc-viewer id="viewer"></cc-viewer><script type="module" src="./src/main.js"></script>');
      writeFileSync(join(root, 'src/main.js'), 'import "chuci"; window.ready = true;');
      const out = join(root, 'out');
      await build({
        root, base: './', logLevel: 'silent', configFile: false,
        resolve: { alias: { chuci: join(DIST, 'chuci.js') } },
        build: { outDir: out, emptyOutDir: true },
      });
      const html = readFileSync(join(out, 'index.html'), 'utf8');
      const requested = await serve(p, html, { dir: out, prefix: '' });
      await start(p);
      const consumerJs = () => requested.filter((name) => name.endsWith('.js'));
      const first = consumerJs().length;
      expect(first).toBeGreaterThan(0);
      expect(consumerJs().filter((name) => readFileSync(join(out, name), 'utf8').includes(THREE_MARK))).toEqual([]);
      await openItems(p, [{ url: './media/pano.png', type: 'panorama' }]);
      await settled(p);
      await expect(p.locator('cc-viewer .viewer-error')).toBeHidden();
      await expect(p.locator('cc-viewer canvas')).toHaveCount(1);
      expect(consumerJs().length).toBeGreaterThan(first);
      expect(consumerJs().some((name) => readFileSync(join(out, name), 'utf8').includes(THREE_MARK))).toBe(true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
