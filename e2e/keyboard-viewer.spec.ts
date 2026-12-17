import { expect, test, type Page } from '@playwright/test';

/** フォーカスを持つ要素を shadow root の中までたどって、所属と印を返す */
async function focusInfo(page: Page) {
  return page.evaluate(() => {
    let active: Element | null = document.activeElement;
    const hosts: string[] = [];
    while (active?.shadowRoot?.activeElement) {
      hosts.push(active.tagName.toLowerCase());
      active = active.shadowRoot.activeElement;
    }
    if (active && active !== document.body) hosts.push(active.tagName.toLowerCase());
    return {
      path: hosts,
      label: active?.getAttribute('aria-label') ?? active?.id ?? '',
      className: active?.className ?? '',
    };
  });
}

async function openWithKeyboard(page: Page) {
  await page.goto('/e2e/fixtures/carousel.html');
  await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
  await page.locator('#before').focus();
  await page.keyboard.press('Tab'); // cc-swiper そのもの
  expect((await focusInfo(page)).path).toEqual(['cc-swiper']);
  await page.keyboard.press('Enter');
  const dialog = page.locator('cc-viewer').locator('.backdrop');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('the carousel opens the viewer from the keyboard as a modal dialog', async ({ page }) => {
  const dialog = await openWithKeyboard(page);
  await expect(dialog).toHaveAttribute('role', 'dialog');
  await expect(dialog).toHaveAttribute('aria-modal', 'true');
  const info = await focusInfo(page);
  expect(info.path[0]).toBe('cc-viewer');
  expect(info.label).toBe('Close');
});

test('Tab and Shift+Tab stay inside the viewer', async ({ page }) => {
  await openWithKeyboard(page);
  await expect(page.locator('cc-viewer').getByRole('button', { name: 'Rotate right' })).toBeVisible();
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    expect((await focusInfo(page)).path[0]).toBe('cc-viewer');
  }
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Shift+Tab');
    expect((await focusInfo(page)).path[0]).toBe('cc-viewer');
  }
});

test('the page behind the viewer does not scroll', async ({ page }) => {
  await openWithKeyboard(page);
  await page.keyboard.press('PageDown');
  await page.keyboard.press('End');
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('rotate and zoom buttons and keys change the image', async ({ page }) => {
  await openWithKeyboard(page);
  const viewer = page.locator('cc-viewer');
  const image = viewer.locator('.renderer-host img');
  await expect(image).toBeVisible();
  const rotateRight = viewer.getByRole('button', { name: 'Rotate right' });
  const box = await rotateRight.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await rotateRight.click();
  // fit のまま 90° 回る（倍率 1 のまま、回した後の外形で枠に収め直す）
  await expect(image).toHaveCSS('transform', /matrix\((0|-?\d\.\d+e-\d+), 1, -1, (0|-?\d\.\d+e-\d+)/);
  await expect(image).toHaveAttribute('style', /rotate\(90deg\) scale\(1\)/);
  await page.keyboard.press('r');
  await page.keyboard.press('l');
  await page.keyboard.press('l');
  await expect(image).toHaveAttribute('style', /rotate\(0deg\)/);
  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  await expect(image).toHaveAttribute('style', /scale\(1\.2(5|49+\d*)\)/);
  await page.keyboard.press('0');
  await expect(image).toHaveAttribute('style', /scale\(1\)/);
});

test('Escape closes the viewer and focus returns to the carousel', async ({ page }) => {
  await openWithKeyboard(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('cc-viewer').locator('.backdrop')).toBeHidden();
  expect((await focusInfo(page)).path[0]).toBe('cc-swiper');
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('a dot keeps focus after it is pressed and has a 24px target', async ({ page }) => {
  await page.goto('/e2e/fixtures/carousel.html');
  const dots = page.locator('#carousel').locator('.cc-bar-dot');
  await expect(dots).toHaveCount(3);
  const box = await dots.nth(2).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(24);
  expect(box!.height).toBeGreaterThanOrEqual(24);
  await dots.nth(2).focus();
  await page.keyboard.press('Enter');
  await expect(dots.nth(2)).toHaveAttribute('aria-current', 'true');
  const info = await focusInfo(page);
  expect(info.label).toBe('Slide 3');
});

for (const width of [320, 360]) {
  test(`viewer buttons do not overlap at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openWithKeyboard(page);
    const viewer = page.locator('cc-viewer');
    await expect(viewer.getByRole('button', { name: 'Rotate right' })).toBeVisible();
    const boxes = await viewer.locator('.nav-button:visible').evaluateAll((buttons) =>
      buttons.map((button) => {
        const r = button.getBoundingClientRect();
        return { name: button.getAttribute('aria-label'), left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      })
    );
    expect(boxes.length).toBeGreaterThanOrEqual(8);
    for (const box of boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlap = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        expect(overlap, `${a.name} overlaps ${b.name}`).toBe(false);
      }
    }
  });
}

test('focus on a viewer dot survives the bar auto-hide', async ({ page }) => {
  await openWithKeyboard(page);
  const dot = page.locator('cc-viewer').locator('.cc-bar-dot[aria-label="Slide 3"]');
  // 「Slide 3」まで Tab で進める
  for (let i = 0; i < 20; i++) {
    if ((await focusInfo(page)).label === 'Slide 3') break;
    await page.keyboard.press('Tab');
  }
  expect((await focusInfo(page)).label).toBe('Slide 3');
  await page.keyboard.press('Enter');
  await expect(dot).toHaveAttribute('aria-current', 'true');
  await page.waitForTimeout(6500);
  const info = await focusInfo(page);
  expect(info.path[0]).toBe('cc-viewer');
  expect(info.label).toBe('Slide 3');
  await expect(page.locator('cc-viewer').locator('.caption')).toBeVisible();
});

test('Escape closes the help before the viewer', async ({ page }) => {
  await openWithKeyboard(page);
  await page.keyboard.press('?');
  const help = page.locator('cc-viewer').locator('.help-panel');
  await expect(help).toBeVisible();
  await expect(help.locator('li')).not.toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(help).toBeHidden();
  await expect(page.locator('cc-viewer').locator('.backdrop')).toBeVisible();
});

test('pressing the image keeps focus inside the viewer', async ({ page }) => {
  await openWithKeyboard(page);
  const image = page.locator('cc-viewer').locator('.renderer-host img');
  await expect(image).toBeVisible();
  await image.click();
  expect((await focusInfo(page)).path[0]).toBe('cc-viewer');
});

test('the help opens right under the "?" button on a wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openWithKeyboard(page);
  const viewer = page.locator('cc-viewer');
  const help = viewer.getByRole('button', { name: 'Controls help' });
  await help.click();
  const panel = viewer.locator('.help-panel');
  await expect(panel).toBeVisible();
  const b = (await help.boundingBox())!;
  const p = (await panel.boundingBox())!;
  expect(Math.abs(p.x + p.width - (b.x + b.width))).toBeLessThanOrEqual(2);
  expect(p.y - (b.y + b.height)).toBeGreaterThanOrEqual(0);
  expect(p.y - (b.y + b.height)).toBeLessThanOrEqual(24);
});

test('"?" and close share a row at 360px, and Next stays usable with the help open at 320x640', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openWithKeyboard(page);
  const viewer = page.locator('cc-viewer');
  const help = (await viewer.getByRole('button', { name: 'Controls help' }).boundingBox())!;
  const close = (await viewer.getByRole('button', { name: 'Close' }).boundingBox())!;
  expect(help.y).toBe(close.y);

  await page.setViewportSize({ width: 320, height: 640 });
  await page.keyboard.press('?');
  await expect(viewer.locator('.help-panel')).toBeVisible();
  // Playwright の click は、要素が他に覆われていると押せずに失敗する
  await viewer.getByRole('button', { name: 'Next' }).click({ timeout: 3000 });
  await expect(viewer.locator('.cc-bar-caption')).toHaveText('Tall');
});

test('rotation keeps the image point at the center of the view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openWithKeyboard(page);
  const image = page.locator('cc-viewer').locator('.renderer-host img');
  await expect(image).toBeVisible();
  // 画像を左下へずらす
  await page.mouse.move(640, 400);
  await page.mouse.down();
  await page.mouse.move(580, 430, { steps: 5 });
  await page.mouse.move(520, 460, { steps: 5 });
  await page.mouse.up();
  /** 画面の中心にある画像の点（元画像の画素、画像の中心から） */
  const centerPoint = () =>
    image.evaluate((img: HTMLImageElement) => {
      const host = img.parentElement!.getBoundingClientRect();
      const m = new DOMMatrix(getComputedStyle(img).transform);
      const cx = host.left + img.offsetLeft + img.offsetWidth / 2;
      const cy = host.top + img.offsetTop + img.offsetHeight / 2;
      const local = m.inverse().transformPoint(
        new DOMPoint(host.left + host.width / 2 - cx, host.top + host.height / 2 - cy)
      );
      const k = img.offsetWidth / img.naturalWidth;
      return [local.x / k, local.y / k];
    });
  const before = await centerPoint();
  expect(Math.hypot(before[0], before[1])).toBeGreaterThan(10);
  await page.keyboard.press('r');
  const after = await centerPoint();
  expect(after[0]).toBeCloseTo(before[0], 0);
  expect(after[1]).toBeCloseTo(before[1], 0);
});

async function openFive(page: Page, width: number, height = 800) {
  await page.setViewportSize({ width, height });
  await page.goto('/e2e/fixtures/carousel.html');
  await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
  await page.evaluate(() => (document.querySelector('#five') as HTMLElement & { openViewer(i: number): Promise<void> }).openViewer(0));
  const image = page.locator('cc-viewer').locator('.renderer-host img');
  await expect(image).toBeVisible();
  return image;
}

test('rotating a fitted landscape photo keeps the whole picture on screen', async ({ page }) => {
  for (const [width, height] of [[1280, 800], [390, 844]]) {
    const image = await openFive(page, width, height);
    await page.keyboard.press('r');
    await expect(image).toHaveAttribute('style', /rotate\(90deg\) scale\(1\)/);
    const host = (await page.locator('cc-viewer').locator('.renderer-host').boundingBox())!;
    const box = (await image.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(host.y - 1);
    expect(box.y + box.height).toBeLessThanOrEqual(host.y + host.height + 1);
    expect(box.x).toBeGreaterThanOrEqual(host.x - 1);
    expect(box.x + box.width).toBeLessThanOrEqual(host.x + host.width + 1);
    // 収まるだけでなく、縦か横のどちらかは枠いっぱい（小さいままではない）
    const fills = Math.abs(box.height - host.height) < 2 || Math.abs(box.width - host.width) < 2;
    expect(fills).toBe(true);
  }
});

test('a dot pressed with the mouse hands focus to the media when the bar hides', async ({ page }) => {
  await openFive(page, 1280);
  const dot = page.locator('cc-viewer').locator('.cc-bar-dot[aria-label="Slide 2"]');
  await dot.click();
  await page.mouse.move(5, 5);
  await expect(page.locator('cc-viewer').locator('.caption')).toBeHidden({ timeout: 8000 });
  const info = await focusInfo(page);
  expect(info.path[0]).toBe('cc-viewer');
  expect(info.className).toBe('content');
});

test('a focused dot moves to the n / N field when the width crosses 480px', async ({ page }) => {
  await openFive(page, 1280);
  await page.locator('cc-viewer').locator('.cc-bar-dot[aria-label="Slide 3"]').focus();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator('cc-viewer').locator('.cc-bar-counter')).toHaveText('1 / 5');
  const info = await focusInfo(page);
  expect(info.path[0]).toBe('cc-viewer');
  expect(info.className).toBe('cc-bar-counter');
});

test('focus on an image control stays on the same control after moving to the next item', async ({ page }) => {
  await openFive(page, 1280);
  await page.locator('cc-viewer').getByRole('button', { name: 'Zoom in' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('cc-viewer').locator('.cc-bar-caption')).toHaveText('Five 2');
  await expect.poll(async () => (await focusInfo(page)).label).toBe('Zoom in');
});
