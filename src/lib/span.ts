export interface SpanMap {
  xs?: number;
  sm?: number;
  md?: number;
  lg?: number;
}

export const GRID_COLUMNS = { xs: 12, sm: 12, md: 12, lg: 12 } as const;

export type GridBreakpoint = keyof typeof GRID_COLUMNS;

export function clampSpan(span: number, breakpoint: GridBreakpoint): number {
  const columns = GRID_COLUMNS[breakpoint];
  const integer = Math.round(span);
  if (integer < 1) {
    return 1;
  }
  return integer > columns ? columns : integer;
}

export function buildSpanVars(span?: SpanMap): Record<string, number> {
  const vars: Record<string, number> = {};
  if (!span) {
    return vars;
  }
  const keys: GridBreakpoint[] = ['xs', 'sm', 'md', 'lg'];
  keys.forEach(function (key) {
    const value = span[key];
    if (value !== undefined) {
      vars['--span-' + key] = clampSpan(value, key);
    }
  });
  return vars;
}
