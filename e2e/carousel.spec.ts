import { expect, test, type Page } from '@playwright/test';

// 矢印・指のスワイプ・自動再生・縮小図・ループ・ビューアとの連携を確かめる。
// fixture の 3 本（#arrows / #autoplay / #thumbs）を上から下まで写す
test.describe('carousel', () => {
  test.use({ viewport: { width: 1280, height: 1100 } });

  function caption(page: Page, id: string) {
    return page.locator(`#${id}`).locator('.cc-bar-caption');
  }

  /** 現在のスライドの番号（cc-swiper の公開の口） */
  function slideIndex(page: Page, id: string) {
    return page
      .locator(`#${id}`)
      .evaluate((el) => (el as unknown as { index: number }).index);
  }

  async function ready(page: Page) {
    await page.goto('/e2e/fixtures/carousel-features.html');
    await page.waitForFunction(() => customElements.get('cc-swiper') !== undefined);
    await expect(caption(page, 'arrows')).toHaveText('One');
    await expect(caption(page, 'autoplay')).toHaveText('One');
    await expect(caption(page, 'thumbs')).toHaveText('One');
  }

  /** 現在のスライドの上で、マウスのドラッグ（pointer events なので指の操作と同じ経路）（移動量 dx） */
  async function dragCurrentSlide(page: Page, id: string, dx: number, opts: { slow?: boolean } = {}) {
    const box = await page.locator(`#${id} .cc-slide img`).first().boundingBox();
    expect(box).not.toBeNull();
    const cx = box!.x + box!.width / 2;
    const cy = box!.y + box!.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    if (opts.slow) {
      // 速いフリックと誤判定しないよう、時間をかけて 2 回に分けて動かす
      await page.mouse.move(cx + dx / 2, cy, { steps: 2 });
      await page.waitForTimeout(150);
      await page.mouse.move(cx + dx, cy, { steps: 2 });
      await page.waitForTimeout(150);
    } else {
      await page.mouse.move(cx + dx, cy, { steps: 8 });
    }
    await page.mouse.up();
  }

  test('the Next and Previous arrows move one slide and announce the change', async ({ page }) => {
    await ready(page);
    await page.locator('#arrows').evaluate((el) => {
      const seen: number[] = [];
      (window as unknown as { __changes: number[] }).__changes = seen;
      el.addEventListener('cc-swiper-index-change', (event) => {
        seen.push((event as CustomEvent<{ index: number }>).detail.index);
      });
    });
    await expect(page.locator('#arrows').locator('#next')).toBeVisible();
    await page.locator('#arrows').locator('#next').click();
    await expect(caption(page, 'arrows')).toHaveText('Two');
    await page.locator('#arrows').locator('#previous').click();
    await expect(caption(page, 'arrows')).toHaveText('One');
    expect(
      await page.evaluate(() => (window as unknown as { __changes: number[] }).__changes)
    ).toEqual([1, 0]);
    expect(await slideIndex(page, 'arrows')).toBe(0);
  });

  test('the arrows wrap around at both ends when there is more than one slide', async ({ page }) => {
    await ready(page);
    await page.locator('#arrows').locator('#previous').click();
    await expect(caption(page, 'arrows')).toHaveText('Three');
    await page.locator('#arrows').locator('#next').click();
    await expect(caption(page, 'arrows')).toHaveText('One');
    expect(await slideIndex(page, 'arrows')).toBe(0);
  });

  test('a left swipe moves to the next slide without opening the viewer', async ({ page }) => {
    await ready(page);
    await dragCurrentSlide(page, 'arrows', -150);
    await expect(caption(page, 'arrows')).toHaveText('Two');
    expect(await slideIndex(page, 'arrows')).toBe(1);
    // スワイプではビューアを開かない
    expect(await page.locator('cc-viewer').count()).toBe(0);
  });

  test('a small slow drag stays on the current slide', async ({ page }) => {
    await ready(page);
    await dragCurrentSlide(page, 'arrows', -16, { slow: true });
    await expect(caption(page, 'arrows')).toHaveText('One');
    expect(await slideIndex(page, 'arrows')).toBe(0);
    expect(await page.locator('cc-viewer').count()).toBe(0);
  });

  test('a right swipe on the first slide wraps to the last', async ({ page }) => {
    await ready(page);
    await dragCurrentSlide(page, 'arrows', 150);
    await expect(caption(page, 'arrows')).toHaveText('Three');
    expect(await slideIndex(page, 'arrows')).toBe(2);
  });

  test('the thumbnail strip jumps to a slide and marks the current one', async ({ page }) => {
    await ready(page);
    const thumbs = page.locator('#thumbs').locator('.gallery-thumb');
    await expect(thumbs).toHaveCount(3);
    await thumbs.nth(2).click();
    await expect(caption(page, 'thumbs')).toHaveText('Three');
    await expect(thumbs.nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(thumbs.nth(0)).not.toHaveAttribute('aria-current', 'true');
    await thumbs.nth(0).click();
    await expect(caption(page, 'thumbs')).toHaveText('One');
    await expect(thumbs.nth(0)).toHaveAttribute('aria-current', 'true');
    expect(await slideIndex(page, 'thumbs')).toBe(0);
  });

  test.describe('autoplay', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('autoplay advances on its own and the stop button halts it', async ({ page }) => {
      await ready(page);
      const line = caption(page, 'autoplay');
      // 約 5 秒ごとに 1 枚送る
      await expect(line).toHaveText('Two', { timeout: 8000 });
      const toggle = page.locator('#autoplay').locator('.autoplay-toggle');
      await expect(toggle).toHaveAttribute('aria-label', 'Stop autoplay');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-label', 'Start autoplay');
      // ホバーによる一時停止と区別するため、ポインタをカルーセルの外へ出す
      await page.mouse.move(4, 4);
      await page.waitForTimeout(5500);
      await expect(line).toHaveText('Two');
      expect(await slideIndex(page, 'autoplay')).toBe(1);
    });

    test('a mouse pointer over the carousel pauses autoplay', async ({ page }) => {
      await ready(page);
      const box = await page.locator('#autoplay').boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.waitForTimeout(5500);
      await expect(caption(page, 'autoplay')).toHaveText('One');
      expect(await slideIndex(page, 'autoplay')).toBe(0);
      // 指が離れると再開する
      await page.mouse.move(4, 4);
      await expect(caption(page, 'autoplay')).toHaveText('Two', { timeout: 8000 });
    });
  });

  test('the viewer opens from the current slide and stays in step with the carousel', async ({ page }) => {
    await ready(page);
    await page.locator('#arrows').locator('#next').click();
    await expect(caption(page, 'arrows')).toHaveText('Two');
    // 今のスライド（Two）をクリックして開く
    await page.locator('#arrows').locator('.cc-slide[data-index="1"] .viewer').click();
    const viewer = page.locator('cc-viewer');
    await expect(viewer.locator('.backdrop')).toBeVisible();
    await expect(viewer.locator('.cc-bar-caption')).toHaveText('Two');
    // ビューアで送ると、裏のカルーセルも同じ番号へ追従する
    await viewer.getByRole('button', { name: 'Next' }).click();
    await expect(viewer.locator('.cc-bar-caption')).toHaveText('Three');
    await expect(caption(page, 'arrows')).toHaveText('Three');
    // 閉じてもカルーセルはその番号のまま
    await page.keyboard.press('Escape');
    await expect(viewer.locator('.backdrop')).toBeHidden();
    await expect(caption(page, 'arrows')).toHaveText('Three');
    expect(await slideIndex(page, 'arrows')).toBe(2);
    // 開き直すと今のスライドの番号で開く
    await page.locator('#arrows').locator('.cc-slide[data-index="2"] .viewer').click();
    await expect(viewer.locator('.backdrop')).toBeVisible();
    await expect(viewer.locator('.cc-bar-caption')).toHaveText('Three');
  });
});
