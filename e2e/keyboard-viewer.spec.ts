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
  await expect(image).toHaveCSS('transform', /matrix\(0, 1, -1, 0|matrix\(6\.\d+e-17, 1, -1/);
  await page.keyboard.press('r');
  await page.keyboard.press('l');
  await page.keyboard.press('l');
  await expect(image).toHaveAttribute('style', /rotate\(0deg\)/);
  await viewer.getByRole('button', { name: 'Zoom in' }).click();
  await expect(image).toHaveAttribute('style', /scale\(1\.25\)/);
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
  const dots = page.locator('cc-swiper').locator('.cc-bar-dot');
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
