import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page, type Route } from '@playwright/test';
import { buildModel, quadrantPng, type ModelOptions } from '../tests/helpers/gltf-fixtures';
import { meshoptCubeGlb } from '../tests/helpers/meshopt-cube';

const SHOTS = process.env.CHUCI_SHOTS_DIR;
const ORIGIN = 'http://127.0.0.1:5179';

type Served = { body: Uint8Array | string; type?: string; delay?: number; status?: number };

/** Serve the generated models under /models/ so the page needs no real server and no network. */
async function serve(page: Page, files: Record<string, Served>) {
  const answered: Record<string, number> = {};
  await page.route('**/models/**', async (route: Route) => {
    const path = new URL(route.request().url()).pathname.replace('/models/', '');
    const file = files[path];
    if (!file) return route.fulfill({ status: 404, body: 'not found' });
    if (file.delay) await new Promise((resolve) => setTimeout(resolve, file.delay));
    await route.fulfill({
      status: file.status ?? 200,
      contentType: file.type ?? 'application/octet-stream',
      body: Buffer.from(file.body as Uint8Array),
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
    answered[path] = (answered[path] ?? 0) + 1;
  });
  return answered;
}

function addModel(files: Record<string, Served>, name: string, options: ModelOptions) {
  const built = buildModel(options);
  files[name] = { body: built.main };
  for (const [file, body] of Object.entries(built.files)) files[file] = { body };
}

/** Count WebGL resources created and deleted, to see whether closing the viewer frees them. */
async function countGlResources(page: Page) {
  await page.addInitScript(() => {
    const counts: Record<string, { made: number; freed: number }> = {};
    const track = (made: string, freed: string, label: string) => {
      counts[label] = { made: 0, freed: 0 };
      for (const proto of [WebGL2RenderingContext.prototype, WebGLRenderingContext.prototype]) {
        const original = (proto as unknown as Record<string, (...args: unknown[]) => unknown>)[made];
        const free = (proto as unknown as Record<string, (...args: unknown[]) => unknown>)[freed];
        if (!original || !free) continue;
        (proto as unknown as Record<string, unknown>)[made] = function (this: unknown, ...args: unknown[]) {
          counts[label].made++;
          return original.apply(this, args);
        };
        (proto as unknown as Record<string, unknown>)[freed] = function (this: unknown, resource: unknown) {
          if (resource) counts[label].freed++;
          return free.call(this, resource);
        };
      }
    };
    track('createTexture', 'deleteTexture', 'textures');
    track('createBuffer', 'deleteBuffer', 'buffers');
    track('createFramebuffer', 'deleteFramebuffer', 'framebuffers');
    track('createRenderbuffer', 'deleteRenderbuffer', 'renderbuffers');
    track('createProgram', 'deleteProgram', 'programs');
    (window as unknown as { glCounts: typeof counts }).glCounts = counts;
  });
}

async function glLeaks(page: Page) {
  return page.evaluate(() => {
    const counts = (window as unknown as { glCounts: Record<string, { made: number; freed: number }> }).glCounts;
    return Object.fromEntries(Object.entries(counts).map(([key, { made, freed }]) => [key, made - freed]));
  });
}

async function open(page: Page, item: Record<string, unknown>) {
  await page.goto('/e2e/fixtures/gltf.html');
  await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
  await page.evaluate((entry) => {
    (document.querySelector('#viewer') as unknown as { open(items: unknown[], index: number): void }).open([entry], 0);
  }, item);
}

/** Read pixels of a screenshot back in the page (there is no PNG decoder in the test runner). */
async function pixels(page: Page, png: Buffer): Promise<{ width: number; height: number; data: number[] }> {
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    return { width: image.width, height: image.height, data: Array.from(ctx.getImageData(0, 0, image.width, image.height).data) };
  }, png.toString('base64'));
}

function dominant(data: number[], match: (r: number, g: number, b: number) => boolean) {
  let count = 0;
  for (let i = 0; i < data.length; i += 4) if (match(data[i], data[i + 1], data[i + 2])) count++;
  return count;
}

async function shoot(page: Page, name: string) {
  const png = await page.screenshot();
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
  return png;
}

// The runners draw with software WebGL, where building the lighting takes seconds: wait for the
// viewer's own "loaded" signal (the spinner goes away) and two drawn frames, never a fixed time.
async function waitRendered(page: Page) {
  await expect(page.locator('cc-viewer .spinner')).toBeHidden({ timeout: 90_000 });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

test.describe('glTF / GLB models', () => {
  test.use({ viewport: { width: 640, height: 480 } });
  test.setTimeout(240_000);

  test('an unlit GLB shows the base color in sRGB, and nothing is requested outside the page', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url);
    });
    const files: Record<string, Served> = {};
    // Linear (0.6, 0.2, 0.1) is sRGB (203, 124, 89) before tone mapping. Khronos PBR Neutral
    // (which the glTF path uses) subtracts 0.04 in linear space, which gives (199, 112, 70).
    addModel(files, 'unlit.glb', { layout: 'glb', unlit: true, color: [0.6, 0.2, 0.1, 1] });
    await serve(page, files);
    await open(page, { url: '/models/unlit.glb', type: '3dmodel' });
    await waitRendered(page);
    await expect(page.locator('cc-viewer .viewer-error')).toBeHidden();
    const { data, width, height } = await pixels(page, await shoot(page, 'glb-unlit-srgb'));
    const at = ((height >> 1) * width + (width >> 1)) * 4;
    expect(Math.abs(data[at] - 199)).toBeLessThanOrEqual(5);
    expect(Math.abs(data[at + 1] - 112)).toBeLessThanOrEqual(5);
    expect(Math.abs(data[at + 2] - 70)).toBeLessThanOrEqual(5);
    expect(external).toEqual([]);
  });

  test('a lit PBR metal is neither black nor white and has shading', async ({ page }) => {
    const files: Record<string, Served> = {};
    addModel(files, 'metal.glb', { layout: 'glb', color: [0.9, 0.6, 0.2, 1], metallic: 1, roughness: 0.35 });
    addModel(files, 'plain.glb', { layout: 'glb', color: [0.5, 0.5, 0.5, 1], metallic: 0, roughness: 0.8 });
    await serve(page, files);
    for (const name of ['metal', 'plain']) {
      await open(page, { url: `/models/${name}.glb`, type: '3dmodel' });
      await waitRendered(page);
      const { data } = await pixels(page, await shoot(page, `glb-pbr-${name}`));
      const lit: number[] = [];
      for (let i = 0; i < data.length; i += 4) if (data[i] + data[i + 1] + data[i + 2] > 30) lit.push((data[i] + data[i + 1] + data[i + 2]) / 3);
      expect(lit.length).toBeGreaterThan(5000);
      const mean = lit.reduce((a, b) => a + b, 0) / lit.length;
      expect(mean).toBeGreaterThan(40);
      expect(mean).toBeLessThan(225);
      const spread = Math.max(...lit) - Math.min(...lit);
      expect(spread).toBeGreaterThan(12); // faces are shaded differently
    }
  });

  // The cube is seen corner-on in a 640 x 480 viewport: these points sit on its top, left and right faces.
  const faces = { top: [320, 165], left: [245, 300], right: [400, 300] } as const;

  test('five looks (matte gray, white, four colors, metal, textured) are neither blown out nor crushed', async ({ page }) => {
    const files: Record<string, Served> = {};
    addModel(files, 'gray.glb', { layout: 'glb', color: [0.5, 0.5, 0.5, 1], metallic: 0, roughness: 1 });
    addModel(files, 'white.glb', { layout: 'glb', color: [1, 1, 1, 1], metallic: 0, roughness: 1 });
    addModel(files, 'four.glb', { layout: 'glb', unlit: true, texture: quadrantPng() });
    addModel(files, 'metal.glb', { layout: 'glb', color: [0.9, 0.6, 0.2, 1], metallic: 1, roughness: 0.35 });
    addModel(files, 'textured.glb', { layout: 'glb', color: [1, 1, 1, 1], metallic: 0, roughness: 0.7, texture: quadrantPng() });
    await serve(page, files);
    for (const name of ['gray', 'white', 'four', 'metal', 'textured']) {
      await open(page, { url: `/models/${name}.glb`, type: '3dmodel' });
      await waitRendered(page);
      const { data, width } = await pixels(page, await shoot(page, `look-${name}`));
      const at = ([x, y]: readonly number[]) => data.slice((y * width + x) * 4, (y * width + x) * 4 + 3);
      console.log(`look ${name}:`, JSON.stringify({ top: at(faces.top), left: at(faces.left), right: at(faces.right) }));
      let model = 0;
      let clipped = 0;
      let crushed = 0;
      for (let i = 0; i < data.length; i += 4) {
        const max = Math.max(data[i], data[i + 1], data[i + 2]);
        if (max < 12) continue; // background and button chrome
        model++;
        if (Math.min(data[i], data[i + 1], data[i + 2]) >= 250) clipped++;
        if (max < 25) crushed++;
      }
      expect(model, name).toBeGreaterThan(20000);
      expect(clipped / model, `${name} blown out`).toBeLessThan(0.05);
      expect(crushed / model, `${name} crushed`).toBeLessThan(0.05);
      for (const point of Object.values(faces)) {
        const [r, g, b] = at(point);
        expect(Math.max(r, g, b), `${name} not black`).toBeGreaterThan(40);
      }
    }
  });

  test('a Meshopt-compressed GLB is decoded in the browser', async ({ page }) => {
    await serve(page, { 'meshopt.glb': { body: meshoptCubeGlb() } });
    await open(page, { url: '/models/meshopt.glb', type: '3dmodel' });
    await waitRendered(page);
    await expect(page.locator('cc-viewer .viewer-error')).toBeHidden();
    const { data, width } = await pixels(page, await shoot(page, 'meshopt-cube'));
    const [x, y] = faces.top;
    expect(data[(y * width + x) * 4]).toBeGreaterThan(60); // the red-orange cube, lit
  });

  test('the built dist loads its glTF chunks next to chuci.js, as from a CDN folder', async ({ page }) => {
    // Serve dist/ as another origin under a nested folder; the chunks must resolve relative to chuci.js.
    const requested: string[] = [];
    await page.route('https://cdn.example.test/**', async (route) => {
      const name = new URL(route.request().url()).pathname.split('/').pop()!;
      requested.push(name);
      if (name === 'page.html') {
        return route.fulfill({
          contentType: 'text/html',
          body: '<cc-viewer id="viewer"></cc-viewer><script type="module">import * as c from "./dist/chuci.js"; window.chuci = c; window.ready = true;</script>',
        });
      }
      if (!readdirSync('dist').includes(name)) return route.fulfill({ status: 404, body: 'no' });
      return route.fulfill({ contentType: 'text/javascript', body: readFileSync(`dist/${name}`), headers: { 'Access-Control-Allow-Origin': '*' } });
    });
    await page.route('https://cdn.example.test/**/models/**', (route) => route.fulfill({ contentType: 'application/octet-stream', body: Buffer.from(meshoptCubeGlb()) }));
    await page.goto('https://cdn.example.test/pkg/v2/page.html');
    await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true, null, { timeout: 90_000 });
    await page.evaluate(() => (document.querySelector('#viewer') as unknown as { open(items: unknown[], index: number): void })
      .open([{ url: '/pkg/v2/models/m.glb', type: '3dmodel' }], 0));
    await waitRendered(page);
    await expect(page.locator('cc-viewer .viewer-error')).toBeHidden();
    expect(requested.some((name) => name.startsWith('gltf-model-'))).toBe(true);
    expect(requested.some((name) => name.startsWith('meshopt_decoder'))).toBe(true);
    expect(requested.every((name) => name === 'page.html' || name === 'm.glb' || /\.js$/.test(name))).toBe(true);
  });

  test('textures from a GLB, a .gltf with files, and a .gltf with data URIs all appear; show-texture=false hides them', async ({ page }) => {
    const files: Record<string, Served> = {};
    const texture = quadrantPng();
    addModel(files, 'tex.glb', { layout: 'glb', unlit: true, texture });
    addModel(files, 'sub/tex.gltf', { layout: 'gltf-external', unlit: true, texture, binName: 'sub-cube.bin', imageName: 'img/tex.png' });
    files['sub/sub-cube.bin'] = files['sub-cube.bin'];
    files['sub/img/tex.png'] = files['img/tex.png'];
    addModel(files, 'embedded.gltf', { layout: 'gltf-embedded', unlit: true, texture });
    await serve(page, files);
    const colors = {
      red: (r: number, g: number, b: number) => r > 150 && g < 70 && b < 70,
      green: (r: number, g: number, b: number) => g > 150 && r < 70 && b < 70,
      blue: (r: number, g: number, b: number) => b > 150 && r < 70 && g < 70,
      yellow: (r: number, g: number, b: number) => r > 150 && g > 150 && b < 70,
    };
    for (const name of ['tex.glb', 'sub/tex.gltf', 'embedded.gltf']) {
      await open(page, { url: `/models/${name}`, type: '3dmodel' });
      await waitRendered(page);
      await expect(page.locator('cc-viewer .viewer-error')).toBeHidden();
      const { data } = await pixels(page, await shoot(page, `texture-${name.replace(/\W/g, '-')}`));
      for (const [color, match] of Object.entries(colors)) {
        expect(dominant(data, match), `${name}: ${color}`).toBeGreaterThan(300);
      }
    }
    await open(page, { url: '/models/tex.glb', type: '3dmodel', showTexture: false });
    await waitRendered(page);
    const { data } = await pixels(page, await shoot(page, 'texture-off'));
    for (const match of Object.values(colors)) expect(dominant(data, match)).toBe(0);
    // The toggle brings the texture back.
    await page.locator('cc-viewer').getByRole('button', { name: /Texture/ }).click();
    await expect(page.locator('cc-viewer').getByRole('button', { name: 'Texture: ON' })).toBeVisible();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const again = await pixels(page, await shoot(page, 'texture-toggled-on'));
    expect(dominant(again.data, colors.red)).toBeGreaterThan(300);
  });

  test('a URL without an extension is told apart by Content-Type and by content', async ({ page }) => {
    const files: Record<string, Served> = {};
    files['api/by-type'] = { body: buildModel({ layout: 'glb', unlit: true, color: [0.6, 0.2, 0.1, 1] }).main, type: 'model/gltf-binary' };
    files['api/by-magic'] = { body: buildModel({ layout: 'glb', unlit: true, color: [0.6, 0.2, 0.1, 1] }).main, type: 'application/octet-stream' };
    files['api/signed.glb'] = files['api/by-magic'];
    await serve(page, files);
    for (const url of ['/models/api/by-type', '/models/api/by-magic', '/models/api/signed.glb?token=a.b.obj&Expires=1']) {
      await open(page, { url, type: '3dmodel' });
      await waitRendered(page);
      await expect(page.locator('cc-viewer .viewer-error')).toBeHidden();
      const { data, width, height } = await pixels(page, await page.screenshot());
      const at = ((height >> 1) * width + (width >> 1)) * 4;
      expect(data[at]).toBeGreaterThan(150);
    }
  });

  test('failures show an error in the viewer, like OBJ failures', async ({ page }) => {
    const files: Record<string, Served> = {};
    const good = buildModel({ layout: 'glb' }).main;
    files['truncated.glb'] = { body: good.subarray(0, good.length - 40) };
    files['html.glb'] = { body: '<html>soft 404</html>', type: 'text/html' };
    addModel(files, 'nobin.gltf', { layout: 'gltf-external' });
    delete files['cube.bin'];
    addModel(files, 'draco.glb', { layout: 'glb', extra: { extensionsUsed: ['KHR_draco_mesh_compression'] } });
    await serve(page, files);
    const cases: Array<[string, string]> = [
      ['/models/missing.glb', 'HTTP 404'],
      ['/models/truncated.glb', 'truncated'],
      ['/models/html.glb', 'Invalid glTF file'],
      ['/models/nobin.gltf', 'cube.bin (HTTP 404)'],
      ['/models/draco.glb', 'Draco'],
      ['/models/anything.fbx', 'Unsupported 3D model format'],
    ];
    for (const [url, message] of cases) {
      await open(page, { url, type: '3dmodel' });
      await expect(page.locator('cc-viewer .viewer-error')).toContainText(message, { timeout: 90_000 });
    }
    await shoot(page, 'error-draco');
  });

  test('generateThumbnail renders GLB and glTF models', async ({ page }) => {
    const files: Record<string, Served> = {};
    addModel(files, 'thumb.glb', { layout: 'glb', unlit: true, texture: quadrantPng() });
    addModel(files, 'dir/thumb.gltf', { layout: 'gltf-external', unlit: true, texture: quadrantPng(), binName: 'b.bin', imageName: 't.png' });
    files['dir/b.bin'] = files['b.bin'];
    files['dir/t.png'] = files['t.png'];
    addModel(files, 'broken.gltf', { layout: 'gltf-external' });
    delete files['cube.bin'];
    await serve(page, files);
    await page.goto('/e2e/fixtures/gltf.html');
    await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
    for (const name of ['thumb.glb', 'dir/thumb.gltf']) {
      const base64 = await page.evaluate(async (url) => {
        const chuci = (window as unknown as { chuci: { generateThumbnail(item: unknown, opts: unknown): Promise<Blob> } }).chuci;
        const blob = await chuci.generateThumbnail({ url, type: '3dmodel' }, { maxSize: 160 });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return btoa(binary);
      }, `/models/${name}`);
      const png = Buffer.from(base64, 'base64');
      expect(png.subarray(1, 4).toString()).toBe('PNG');
      if (SHOTS) (await import('node:fs')).writeFileSync(`${SHOTS}/thumbnail-${name.replace(/\W/g, '-')}.png`, png);
      const { data } = await pixels(page, png);
      const coloured = dominant(data, (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 120);
      expect(coloured, name).toBeGreaterThan(500);
    }
    await expect(page.evaluate(async () => {
      const chuci = (window as unknown as { chuci: { generateThumbnail(item: unknown, opts: unknown): Promise<Blob> } }).chuci;
      await chuci.generateThumbnail({ url: '/models/broken.gltf', type: '3dmodel' }, { maxSize: 160 });
    })).rejects.toThrow(/b\.bin|cube\.bin|404/);
  });

  test('closing the viewer frees as many WebGL resources as an OBJ does, and the loading paths add none', async ({ page }) => {
    await countGlResources(page);
    const files: Record<string, Served> = {};
    addModel(files, 'a.glb', { layout: 'glb', texture: quadrantPng(), metallic: 0.5 });
    files['cube.obj'] = { body: 'v 0 0 0\nv 2 0 0\nv 0 2 0\nv 0 0 2\nf 1 2 3\nf 1 3 4\nf 1 4 2\nf 2 4 3', type: 'text/plain' };
    files['slow.glb'] = { body: buildModel({ layout: 'glb', texture: quadrantPng() }).main, delay: 800 };
    const answered = await serve(page, files);
    await page.goto('/e2e/fixtures/gltf.html');
    await page.waitForFunction(() => (window as unknown as { ready?: boolean }).ready === true);
    const viewer = (fn: string, ...args: unknown[]) => page.evaluate(([name, rest]) => {
      const el = document.querySelector('#viewer') as unknown as Record<string, (...a: unknown[]) => unknown>;
      return el[name as string](...(rest as unknown[]));
    }, [fn, args] as const);
    const total = async () => Object.entries(await glLeaks(page));
    const grew = async (before: Array<[string, number]>) => Object.fromEntries((await total()).map(([key, value], i) => [key, value - before[i][1]]));

    // three.js itself keeps a few objects per renderer (for example its empty textures) until the
    // context goes away, so an OBJ open and close is the baseline for one viewer.
    let before = await total();
    await viewer('open', [{ url: '/models/cube.obj', type: '3dmodel' }], 0);
    await waitRendered(page);
    await viewer('close');
    const obj = await grew(before);
    before = await total();
    await viewer('open', [{ url: '/models/a.glb', type: '3dmodel' }], 0);
    await waitRendered(page);
    expect(await page.locator('cc-viewer canvas').count()).toBe(1);
    await viewer('close');
    expect(await page.locator('cc-viewer canvas').count()).toBe(0);
    const glb = await grew(before);
    console.log('WebGL resources left per viewer (created minus deleted): OBJ', JSON.stringify(obj), 'glTF', JSON.stringify(glb));
    // PBR shaders make three.js create one lookup texture of its own (found by tracing the allocation to
    // the renderer, not to the model or the environment); it lives until the context is released.
    const pbrLookup: Record<string, number> = { textures: 1 };
    for (const key of Object.keys(obj)) expect(glb[key], `glTF ${key}`).toBeLessThanOrEqual(obj[key] + (pbrLookup[key] ?? 0));

    // Close while the file is still on its way: the late answer must add nothing to the baseline.
    before = await total();
    await viewer('open', [{ url: '/models/slow.glb', type: '3dmodel' }], 0);
    await expect(page.locator('cc-viewer .spinner')).toBeVisible();
    await viewer('close');
    await expect.poll(() => answered['slow.glb'] ?? 0, { timeout: 60_000 }).toBe(1);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await page.locator('cc-viewer canvas').count()).toBe(0);
    const aborted = await grew(before);
    console.log('close during load:', JSON.stringify(aborted));
    for (const key of Object.keys(obj)) expect(aborted[key], `aborted ${key}`).toBeLessThanOrEqual(obj[key]);

    // Switching models inside one viewer, including away from one that is still loading.
    before = await total();
    await viewer('open', [{ url: '/models/a.glb', type: '3dmodel' }, { url: '/models/slow.glb', type: '3dmodel' }, { url: '/models/a.glb', type: '3dmodel' }], 0);
    await waitRendered(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('cc-viewer .spinner')).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await waitRendered(page);
    await viewer('close');
    expect(await page.locator('cc-viewer canvas').count()).toBe(0);
    const switched = await grew(before);
    console.log('three slides:', JSON.stringify(switched));
    // One baseline per viewer instance that drew something: at most three.
    for (const key of Object.keys(obj)) expect(switched[key], `switched ${key}`).toBeLessThanOrEqual((obj[key] + (pbrLookup[key] ?? 0)) * 3);
  });
});
