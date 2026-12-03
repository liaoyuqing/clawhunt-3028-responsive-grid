import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const xsSplit = css.split('@media (max-width: 575px)');
const baseSheet = xsSplit[0];
const xsSheet = xsSplit[1] ?? '';

const ladderMatches = Array.from(baseSheet.matchAll(/--fs-(\d+):\s*(\d+)px/g));
const ladder = ladderMatches
  .map(function (match) {
    return Number(match[2]);
  })
  .sort(function (a, b) {
    return b - a;
  });

function pxFromVar(sheet: string, token: string): number {
  const pattern = new RegExp('--fs-' + token + ':\\s*var\\(--fs-(\\d+)\\)');
  const match = pattern.exec(sheet);
  if (match === null) {
    throw new Error('token not found: ' + token);
  }
  return Number(match[1]);
}

function intOf(sheet: string, name: string): number {
  const pattern = new RegExp(name + ':\\s*(\\d+);');
  const match = pattern.exec(sheet);
  if (match === null) {
    throw new Error('value not found: ' + name);
  }
  return Number(match[1]);
}

function pxOf(sheet: string, name: string): number {
  const pattern = new RegExp(name + ':\\s*(\\d+)px');
  const match = pattern.exec(sheet);
  if (match === null) {
    throw new Error('value not found: ' + name);
  }
  return Number(match[1]);
}

describe('type ladder', () => {
  it('defines a strictly descending ladder of eight rungs', () => {
    expect(ladder).toEqual([48, 40, 32, 26, 22, 18, 16, 14]);
  });

  it('drops every heading exactly one rung at xs', () => {
    const levels = ['h1', 'h2', 'h3'];
    levels.forEach(function (level) {
      const baseIndex = ladder.indexOf(pxFromVar(baseSheet, level));
      const xsIndex = ladder.indexOf(pxFromVar(xsSheet, level));
      expect(baseIndex).toBeGreaterThanOrEqual(0);
      expect(xsIndex).toBe(baseIndex + 1);
    });
  });

  it('leaves body and small text untouched at xs', () => {
    expect(xsSheet).not.toContain('--fs-body');
    expect(xsSheet).not.toContain('--fs-small');
    expect(pxFromVar(baseSheet, 'h1')).toBe(40);
    expect(pxFromVar(xsSheet, 'h1')).toBe(32);
  });
});

describe('breakpoint tokens', () => {
  it('matches the documented container padding ladder', () => {
    const blocks = css.split('@media (min-width: ');
    expect(pxOf(blocks[0], '--pad-inline')).toBe(16);
    expect(pxOf(blocks[1], '--pad-inline')).toBe(24);
    expect(pxOf(blocks[2], '--pad-inline')).toBe(32);
    expect(pxOf(blocks[3], '--pad-inline')).toBe(40);
  });

  it('matches the documented grid gap and column ladder', () => {
    const blocks = css.split('@media (min-width: ');
    expect(pxOf(blocks[0], '--grid-gap')).toBe(16);
    expect(pxOf(blocks[1], '--grid-gap')).toBe(20);
    expect(pxOf(blocks[2], '--grid-gap')).toBe(24);
    expect(pxOf(blocks[3], '--grid-gap')).toBe(32);
    expect(intOf(blocks[0], '--grid-cols')).toBe(12);
    expect(intOf(blocks[1], '--grid-cols')).toBe(12);
    expect(intOf(blocks[2], '--grid-cols')).toBe(12);
    expect(intOf(blocks[3], '--grid-cols')).toBe(12);
  });

  it('caps the container at 1200px of inner content', () => {
    expect(css).toContain('--container-max: 1200px');
  });
});
