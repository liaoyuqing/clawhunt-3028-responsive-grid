import { test, expect } from '@playwright/test';
import {
  VIEWPORTS,
  containerBox,
  imageState,
  settleImages,
  gridMetrics,
  headingSize,
  measureOverflow,
  navState,
  overflowingElements,
} from './helpers';

for (const spec of VIEWPORTS) {
  test.describe('viewport ' + spec.name, function () {
    test.use({ viewport: { width: spec.width, height: spec.height } });

    test('page has no horizontal scroll', async function ({ page }) {
      await page.goto('/');
      const metrics = await measureOverflow(page);
      expect(metrics.innerWidth).toBe(spec.width);
      expect(metrics.overflowing).toBe(false);
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
      const offenders = await overflowingElements(page);
      expect(offenders).toEqual([]);
    });

    test('container padding and capped content width', async function ({ page }) {
      await page.goto('/');
      const box = await containerBox(page);
      expect(Math.round(box.paddingLeft)).toBe(spec.pad);
      expect(Math.round(box.paddingRight)).toBe(spec.pad);
      const viewport = await page.evaluate(function () {
        return document.documentElement.clientWidth;
      });
      const containerWidth = Math.min(viewport, 1200 + spec.pad * 2);
      expect(Math.round(box.width)).toBe(Math.round(containerWidth));
      expect(Math.round(box.contentWidth)).toBe(Math.round(containerWidth - spec.pad * 2));
    });

    test('grid exposes the documented track count and gap', async function ({ page }) {
      await page.goto('/');
      const stats = await gridMetrics(page, 'stats-grid');
      const features = await gridMetrics(page, 'features-grid');
      expect(stats.columns).toBe(spec.cols);
      expect(features.columns).toBe(spec.cols);
      expect(Math.round(stats.gap)).toBe(spec.gap);
      expect(Math.round(features.gap)).toBe(spec.gap);
    });

    test('h1 uses the documented type token', async function ({ page }) {
      await page.goto('/');
      expect(await headingSize(page)).toBe(spec.h1);
    });

    test('navigation takes the documented form', async function ({ page }) {
      await page.goto('/');
      const nav = await navState(page);
      if (spec.width >= 1280) {
        expect(nav.desktopVisible).toBe(true);
        expect(nav.toggleVisible).toBe(false);
        expect(nav.ctaVisible).toBe(true);
        expect(nav.loginVisible).toBe(false);
        await page.locator('.nav-item--has-menu > a').hover();
        await expect(page.locator('[data-testid="nav-sub"]')).toBeVisible();
      } else if (spec.width >= 992) {
        expect(nav.desktopVisible).toBe(true);
        expect(nav.toggleVisible).toBe(false);
        expect(nav.ctaVisible).toBe(false);
        expect(nav.loginVisible).toBe(true);
        await page.locator('.nav-item--has-menu > a').hover();
        await expect(page.locator('[data-testid="nav-sub"]')).toBeHidden();
      } else {
        expect(nav.desktopVisible).toBe(false);
        expect(nav.toggleVisible).toBe(true);
      }
    });
  });
}

test.describe('responsive image', function () {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('renders four srcset widths in the live DOM', async function ({ page }) {
    await page.goto('/');
    const value = await page.locator('[data-testid="responsive-image"]').first().getAttribute('srcset');
    expect(value).not.toBeNull();
    const widths = (value ?? '')
      .split(',')
      .map(function (part) {
        return Number(part.trim().split(/\s+/)[1].replace('w', ''));
      });
    expect(widths).toEqual([480, 960, 1440, 1920]);
  });

  test('reserves every image box while the bytes are blocked', async function ({ page }) {
    await page.route('**/images/**', function (route) {
      return route.abort();
    });
    await page.goto('/');
    const boxes = await page.evaluate(function () {
      return Array.from(document.querySelectorAll('[data-testid="responsive-image"]')).map(function (node) {
        const img = node as HTMLImageElement;
        const rect = img.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          attrRatio: Number(img.getAttribute('width')) / Number(img.getAttribute('height')),
        };
      });
    });
    expect(boxes.length).toBe(2);
    boxes.forEach(function (box) {
      expect(box.height).toBeGreaterThan(0);
      expect(box.width / box.height).toBeCloseTo(box.attrRatio, 2);
    });
  });
});

test.describe('mobile drawer', function () {
  test.use({ viewport: { width: 375, height: 812 } });

  test('opens and closes from the toggle button', async function ({ page }) {
    await page.goto('/');
    const drawer = page.locator('[data-testid="nav-drawer"]');
    const toggle = page.locator('[data-testid="nav-toggle"]');
    await expect(drawer).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(drawer).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.click();
    await expect(drawer).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
test.describe('browser picks a width from the srcset', function () {
  test('375px viewport loads the 480 asset', async function ({ page }) {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const current = await page.locator('[data-testid="responsive-image"]').first().evaluate(function (node) {
      return (node as HTMLImageElement).currentSrc;
    });
    expect(current.endsWith('-480.webp')).toBe(true);
  });

  test('1280px viewport loads the 1440 asset', async function ({ page }) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const current = await page.locator('[data-testid="responsive-image"]').first().evaluate(function (node) {
      return (node as HTMLImageElement).currentSrc;
    });
    expect(current.endsWith('-1440.webp')).toBe(true);
  });
});
test.describe('image assets', function () {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('every image on the page decodes with a non zero natural width', async function ({ page }) {
    await page.goto('/');
    await settleImages(page);
    const images = await imageState(page);
    expect(images.length).toBe(2);
    images.forEach(function (image) {
      expect(image.natural).toBeGreaterThan(0);
    });
  });
});
