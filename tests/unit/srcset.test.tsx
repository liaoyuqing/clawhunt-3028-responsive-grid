import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  SRCSET_WIDTHS,
  buildSrcset,
  isExactWidthSet,
  parseSrcset,
  srcsetWidths,
} from '../../src/lib/srcset';
import { ResponsiveImage } from '../../src/components/ResponsiveImage';

describe('buildSrcset', () => {
  it('emits exactly the four required widths in ascending order', () => {
    const value = buildSrcset('/images/hero');
    expect(srcsetWidths(value)).toEqual([480, 960, 1440, 1920]);
    expect(value.split(',')).toHaveLength(4);
  });

  it('keeps the 480/960/1440/1920 width set verbatim', () => {
    expect(SRCSET_WIDTHS).toEqual([480, 960, 1440, 1920]);
    expect(buildSrcset('/images/hero')).toBe(
      '/images/hero-480.webp 480w, /images/hero-960.webp 960w, ' +
        '/images/hero-1440.webp 1440w, /images/hero-1920.webp 1920w',
    );
  });

  it('tolerates a trailing slash and a leading dot on the extension', () => {
    const value = buildSrcset('/images/space/', '.avif');
    expect(srcsetWidths(value)).toEqual([480, 960, 1440, 1920]);
    expect(parseSrcset(value)[0].url).toBe('/images/space-480.avif');
  });

  it('rejects a five-entry width set', () => {
    const five = buildSrcset('/images/hero') + ', /images/hero-2560.webp 2560w';
    expect(srcsetWidths(five)).toHaveLength(5);
    expect(isExactWidthSet(five)).toBe(false);
  });

  it('rejects a width set with the right count but wrong widths', () => {
    const wrong = '/a-360.webp 360w, /a-720.webp 720w, /a-1080.webp 1080w, /a-2160.webp 2160w';
    expect(isExactWidthSet(wrong)).toBe(false);
    expect(isExactWidthSet(buildSrcset('/a'))).toBe(true);
  });
});

describe('ResponsiveImage markup', () => {
  const html = renderToStaticMarkup(
    <ResponsiveImage basePath="/images/hero" alt="demo" width={1920} height={1080} />,
  );

  it('renders a srcset attribute holding the four widths', () => {
    const match = /srcset="([^"]+)"/i.exec(html);
    expect(match).not.toBeNull();
    const value = match === null ? '' : match[1];
    expect(srcsetWidths(value)).toEqual([480, 960, 1440, 1920]);
  });

  it('reserves the aspect ratio with width and height attributes', () => {
    expect(html).toContain('width="1920"');
    expect(html).toContain('height="1080"');
  });

  it('ships a sizes hint and a 1440 fallback src', () => {
    expect(html).toContain('sizes="');
    expect(html).toContain('src="/images/hero-1440.webp"');
  });
});
