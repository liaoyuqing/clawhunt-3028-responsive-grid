import { buildSrcset, DEFAULT_SIZES } from '../lib/srcset';

export interface ResponsiveImageProps {
  basePath: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  extension?: string;
}

export function ResponsiveImage(props: ResponsiveImageProps) {
  const extension = props.extension ?? 'webp';
  const fallbackWidth = 1440;
  const className = ['responsive-image', props.className].filter(Boolean).join(' ');
  return (
    <img
      className={className}
      src={props.basePath + '-' + fallbackWidth + '.' + extension}
      srcSet={buildSrcset(props.basePath, extension)}
      sizes={props.sizes ?? DEFAULT_SIZES}
      width={props.width}
      height={props.height}
      alt={props.alt}
      loading={props.loading ?? 'lazy'}
      decoding="async"
      data-testid="responsive-image"
    />
  );
}
