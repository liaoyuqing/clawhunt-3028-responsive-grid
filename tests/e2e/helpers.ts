import type { Page } from '@playwright/test';

export interface ViewportSpec {
  name: string;
  width: number;
  height: number;
  pad: number;
  gap: number;
  cols: number;
  h1: number;
}

export const VIEWPORTS: ViewportSpec[] = [
  { name: 'xs-375x812', width: 375, height: 812, pad: 16, gap: 16, cols: 12, h1: 32 },
  { name: 'sm-768x1024', width: 768, height: 1024, pad: 24, gap: 20, cols: 12, h1: 40 },
  { name: 'md-1024x768', width: 1024, height: 768, pad: 32, gap: 24, cols: 12, h1: 40 },
  { name: 'lg-1280x800', width: 1280, height: 800, pad: 40, gap: 32, cols: 12, h1: 40 },
  { name: 'lg-1920x1080', width: 1920, height: 1080, pad: 40, gap: 32, cols: 12, h1: 40 },
];

export const SHOT_VIEWPORTS: ViewportSpec[] = VIEWPORTS.filter(function (spec) {
  return ['xs-375x812', 'sm-768x1024', 'lg-1280x800', 'lg-1920x1080'].indexOf(spec.name) >= 0;
});

export interface OverflowMetrics {
  scrollWidth: number;
  clientWidth: number;
  innerWidth: number;
  overflowing: boolean;
}

export interface ContainerBox {
  width: number;
  paddingLeft: number;
  paddingRight: number;
  contentWidth: number;
}

export interface GridMetrics {
  columns: number;
  gap: number;
}

export interface NavState {
  desktopVisible: boolean;
  toggleVisible: boolean;
  ctaVisible: boolean;
  loginVisible: boolean;
}

export async function measureOverflow(page: Page): Promise<OverflowMetrics> {
  return page.evaluate(function () {
    const doc = document.documentElement;
    const body = document.body;
    const scrollWidth = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0);
    const clientWidth = doc.clientWidth;
    return {
      scrollWidth: scrollWidth,
      clientWidth: clientWidth,
      innerWidth: window.innerWidth,
      overflowing: scrollWidth > clientWidth,
    };
  });
}

export async function overflowingElements(page: Page): Promise<string[]> {
  return page.evaluate(function () {
    const limit = document.documentElement.clientWidth;
    const nodes = Array.from(document.querySelectorAll('body *'));
    const offenders: string[] = [];
    nodes.forEach(function (node) {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.right > limit + 1) {
        const name = node.tagName.toLowerCase();
        const className = typeof node.className === 'string' ? node.className.trim() : '';
        offenders.push(name + (className ? '.' + className.split(/\s+/).join('.') : '') + ' right=' + Math.round(rect.right));
      }
    });
    return offenders.slice(0, 10);
  });
}

export async function containerBox(page: Page): Promise<ContainerBox> {
  return page.evaluate(function () {
    const node = document.querySelector('.container');
    if (!node) {
      throw new Error('container not found');
    }
    const style = getComputedStyle(node);
    const rect = node.getBoundingClientRect();
    const paddingLeft = parseFloat(style.paddingLeft);
    const paddingRight = parseFloat(style.paddingRight);
    return {
      width: rect.width,
      paddingLeft: paddingLeft,
      paddingRight: paddingRight,
      contentWidth: rect.width - paddingLeft - paddingRight,
    };
  });
}

export async function gridMetrics(page: Page, testId: string): Promise<GridMetrics> {
  return page.evaluate(function (id) {
    const node = document.querySelector('[data-testid="' + id + '"]');
    if (!node) {
      throw new Error('grid not found: ' + id);
    }
    const style = getComputedStyle(node);
    const tracks = style.gridTemplateColumns.trim().split(/\s+/);
    return { columns: tracks.length, gap: parseFloat(style.columnGap) };
  }, testId);
}

export async function headingSize(page: Page): Promise<number> {
  return page.evaluate(function () {
    const node = document.querySelector('h1');
    if (!node) {
      throw new Error('h1 not found');
    }
    return parseFloat(getComputedStyle(node).fontSize);
  });
}

export async function settleImages(page: Page): Promise<void> {
  await page.evaluate(async function () {
    await document.fonts.ready;
    const images = Array.from(document.querySelectorAll('img'));
    images.forEach(function (img) {
      img.loading = 'eager';
    });
    await Promise.all(
      images.map(function (img) {
        if (img.complete && img.naturalWidth > 0) {
          return Promise.resolve(true);
        }
        return new Promise<boolean>(function (resolve) {
          img.addEventListener('load', function () {
            resolve(true);
          }, { once: true });
          img.addEventListener('error', function () {
            resolve(false);
          }, { once: true });
        });
      }),
    );
    await Promise.all(
      images.map(function (img) {
        return img.decode().catch(function () {
          return undefined;
        });
      }),
    );
  });
  await page.evaluate(function () {
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page.waitForTimeout(150);
  await page.evaluate(function () {
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(150);
}

export async function imageState(page: Page): Promise<Array<{ src: string; natural: number }>> {
  return page.evaluate(function () {
    return Array.from(document.querySelectorAll('img')).map(function (img) {
      return { src: img.currentSrc, natural: img.naturalWidth };
    });
  });
}

export async function navState(page: Page): Promise<NavState> {
  return {
    desktopVisible: await page.locator('[data-testid="nav-desktop"]').isVisible(),
    toggleVisible: await page.locator('[data-testid="nav-toggle"]').isVisible(),
    ctaVisible: await page.locator('[data-testid="nav-cta"]').isVisible(),
    loginVisible: await page.locator('.nav-login').isVisible(),
  };
}
