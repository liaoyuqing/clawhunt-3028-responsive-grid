import { test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { SHOT_VIEWPORTS, settleImages } from '../e2e/helpers';

const SHOT_DIR = 'docs/screenshots';
const LOG_PATH = 'docs/checks/screenshot-metrics.log';

test('capture the four required viewports', async function ({ page }) {
  mkdirSync(SHOT_DIR, { recursive: true });
  mkdirSync('docs/checks', { recursive: true });
  const lines: string[] = [];
  lines.push('# viewport | file | bytes | sha256 (first 12) | page height | horizontal overflow');
  for (const spec of SHOT_VIEWPORTS) {
    await page.setViewportSize({ width: spec.width, height: spec.height });
    await page.goto('/');
    await settleImages(page);
    await page.mouse.move(0, 0);
    const file = SHOT_DIR + '/home-' + spec.name + '.png';
    await page.screenshot({ path: file, fullPage: true, animations: 'disabled', caret: 'hide' });
    const bytes = readFileSync(file);
    const digest = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
    const metrics = await page.evaluate(function () {
      return {
        height: document.documentElement.scrollHeight,
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      };
    });
    lines.push(
      spec.width + 'x' + spec.height + ' | ' + file + ' | ' + bytes.length + ' | ' + digest +
        ' | ' + metrics.height + ' | ' + String(metrics.overflow),
    );
  }
  writeFileSync(LOG_PATH, lines.join('\n') + '\n', 'utf8');
});
