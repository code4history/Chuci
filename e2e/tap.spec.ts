import { expect, test } from '@playwright/test';

test.describe('touch', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  for (const [name, x, y] of [['close', 356, 34], ['help', 304, 34]] as const) {
    test(`tapping a slide under the viewer's ${name} button keeps the viewer open`, async ({ page }) => {
      await page.goto('/e2e/fixtures/touch.html');
      await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
      await expect(page.locator('#top').locator('.cc-slide img').first()).toBeVisible();
      await page.touchscreen.tap(x, y);
      const backdrop = page.locator('cc-viewer').locator('.backdrop');
      await expect(backdrop).toBeVisible();
      await page.waitForTimeout(600);
      await expect(backdrop).toBeVisible();
      await expect(page.locator('cc-viewer').locator('.help-panel')).toBeHidden();
    });
  }
});

test('a vertical mouse drag over a slide does not open the viewer', async ({ page }) => {
  await page.goto('/e2e/fixtures/touch.html');
  await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
  await page.mouse.move(200, 100);
  await page.mouse.down();
  await page.mouse.move(200, 140, { steps: 4 });
  await page.mouse.move(200, 180, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  // ビューアの要素が無い場合も、隠れている場合も通る
  await expect(page.locator('cc-viewer').locator('.backdrop')).toBeHidden();
  // ふつうのクリックでは開く（比べるため）
  await page.mouse.click(200, 100);
  await expect(page.locator('cc-viewer').locator('.backdrop')).toBeVisible();
});

test('a tap whose click never came does not open the viewer when Next is pressed later', async ({ page }) => {
  await page.goto('/e2e/fixtures/touch.html');
  await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
  // click の来ないタップ（pointerdown と pointerup だけ）
  await page.evaluate(() => {
    const slide = document.querySelector('#top')!.shadowRoot!.querySelector('.cc-slide img')!;
    for (const type of ['pointerdown', 'pointerup'])
      slide.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 7, isPrimary: true, button: 0, clientX: 100, clientY: 100 }));
  });
  await page.waitForTimeout(500);
  await page.locator('#top').locator('#next').click();
  await page.waitForTimeout(400);
  await expect(page.locator('cc-viewer').locator('.backdrop')).toBeHidden();
  await expect(page.locator('#top').locator('.cc-bar-caption')).toHaveText('Two');
});
