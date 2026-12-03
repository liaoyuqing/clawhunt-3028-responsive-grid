import { describe, expect, it } from 'vitest';
import { GRID_COLUMNS, buildSpanVars, clampSpan } from '../../src/lib/span';

describe('grid column ladder', () => {
  it('uses 4, 6, 12, 12 tracks in the four breakpoints', () => {
    expect(GRID_COLUMNS).toEqual({ xs: 4, sm: 6, md: 12, lg: 12 });
  });
});

describe('clampSpan', () => {
  it('clamps a span to the track count of the breakpoint', () => {
    expect(clampSpan(8, 'xs')).toBe(4);
    expect(clampSpan(8, 'sm')).toBe(6);
    expect(clampSpan(8, 'md')).toBe(8);
    expect(clampSpan(8, 'lg')).toBe(8);
  });

  it('never returns less than one track', () => {
    expect(clampSpan(0, 'lg')).toBe(1);
    expect(clampSpan(-3, 'lg')).toBe(1);
  });

  it('rounds fractional spans', () => {
    expect(clampSpan(3.4, 'lg')).toBe(3);
    expect(clampSpan(3.6, 'lg')).toBe(4);
  });
});

describe('buildSpanVars', () => {
  it('emits one custom property per declared breakpoint', () => {
    expect(buildSpanVars({ xs: 2, md: 4 })).toEqual({ '--span-xs': 2, '--span-md': 4 });
  });

  it('emits nothing when no span is given', () => {
    expect(buildSpanVars(undefined)).toEqual({});
  });
});
