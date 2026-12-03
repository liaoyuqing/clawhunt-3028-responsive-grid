import { test, expect } from '@playwright/test';
import { measureOverflow } from './helpers';

test.describe('overflow guard is not vacuous', function () {
  test.use({ viewport: { width: 375, height: 812 } });

  test('flags a page that is deliberately 1600px wide', async function ({ page }) {
    await page.goto('/fixtures/overflow-demo.html');
    const metrics = await measureOverflow(page);
    expect(metrics.overflowing).toBe(true);
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
    expect(metrics.scrollWidth).toBeGreaterThanOrEqual(1600);
  });

  test('does not flag the demo page at the same width', async function ({ page }) {
    await page.goto('/');
    const metrics = await measureOverflow(page);
    expect(metrics.overflowing).toBe(false);
    expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
  });
});
