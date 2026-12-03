import { test, expect } from '@playwright/test';
import { SHOT_VIEWPORTS, settleImages } from './helpers';

for (const spec of SHOT_VIEWPORTS) {
  test('screenshot regression ' + spec.name, async function ({ page }) {
    await page.setViewportSize({ width: spec.width, height: spec.height });
    await page.goto('/');
    await settleImages(page);
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot('home-' + spec.name + '.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });
}
