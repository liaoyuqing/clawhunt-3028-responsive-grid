export const SRCSET_WIDTHS = [480, 960, 1440, 1920] as const;

export type SrcsetWidth = (typeof SRCSET_WIDTHS)[number];

export interface SrcsetEntry {
  url: string;
  width: number;
}

export const DEFAULT_SIZES =
  '(max-width: 575px) 100vw, (max-width: 991px) 720px, (max-width: 1279px) 928px, 1200px';

export function buildSrcset(basePath: string, extension = 'webp'): string {
  const base = basePath.replace(/\/+$/, '');
  const ext = extension.replace(/^\./, '');
  return SRCSET_WIDTHS.map(function (width) {
    return base + '-' + width + '.' + ext + ' ' + width + 'w';
  }).join(', ');
}

export function parseSrcset(value: string): SrcsetEntry[] {
  return value
    .split(',')
    .map(function (part) {
      return part.trim();
    })
    .filter(function (part) {
      return part.length > 0;
    })
    .map(function (part) {
      const pieces = part.split(/\s+/);
      const url = pieces[0];
      const descriptor = pieces[1] === undefined ? '' : pieces[1];
      const width = Number(descriptor.replace(/w$/, ''));
      return { url: url, width: width };
    });
}

export function srcsetWidths(value: string): number[] {
  return parseSrcset(value).map(function (entry) {
    return entry.width;
  });
}

export function isExactWidthSet(value: string): boolean {
  const widths = srcsetWidths(value);
  if (widths.length !== SRCSET_WIDTHS.length) {
    return false;
  }
  return SRCSET_WIDTHS.every(function (width, index) {
    return widths[index] === width;
  });
}
