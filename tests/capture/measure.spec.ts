import { test } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { VIEWPORTS, containerBox, gridMetrics, headingSize, navState, settleImages, measureOverflow } from '../e2e/helpers';

test('dump measured layout metrics for every breakpoint', async function ({ page }) {
  mkdirSync('docs/checks', { recursive: true });
  const lines: string[] = [];
  lines.push('# viewport | clientWidth | scrollWidth | containerWidth | padding | contentWidth | gridCols | gridGap | h1 | nav | currentSrc');
  for (const spec of VIEWPORTS) {
    await page.setViewportSize({ width: spec.width, height: spec.height });
    await page.goto('/');
    await settleImages(page);
    const overflow = await measureOverflow(page);
    const box = await containerBox(page);
    const grid = await gridMetrics(page, 'stats-grid');
    const h1 = await headingSize(page);
    const nav = await navState(page);
    const current = await page.locator('[data-testid="responsive-image"]').first().evaluate(function (node) {
      return (node as HTMLImageElement).currentSrc;
    });
    let navLabel = 'fold-drawer';
    if (nav.desktopVisible) {
      navLabel = nav.ctaVisible ? 'horizontal-dropdown-cta' : 'horizontal-login';
    }
    lines.push(
      spec.width + 'x' + spec.height + ' | ' + overflow.clientWidth + ' | ' + overflow.scrollWidth +
        ' | ' + Math.round(box.width) + ' | ' + Math.round(box.paddingLeft) + ' | ' + Math.round(box.contentWidth) +
        ' | ' + grid.columns + ' | ' + Math.round(grid.gap) + ' | ' + Math.round(h1) + ' | ' + navLabel +
        ' | ' + current.split('/').pop(),
    );
  }
  writeFileSync('docs/checks/metrics.log', lines.join('\n') + '\n', 'utf8');
});
