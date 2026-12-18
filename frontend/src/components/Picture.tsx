import { cn } from '@/lib/utils';

const IMG = './img/';

/** Responsive Bild: WebP mit JPEG-Fallback, Breiten 480/832, lazy geladen, feste Maße gegen Layout-Shift. */
export function Picture({
  slug,
  alt,
  sizes = '(max-width: 700px) 92vw, 420px',
  className,
  imgClassName,
  eager = false,
}: {
  slug: string;
  alt: string;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  return (
    <picture className={cn('block', className)}>
      <source type="image/webp" srcSet={`${IMG}${slug}-480.webp 480w, ${IMG}${slug}-832.webp 832w`} sizes={sizes} />
      <img
        src={`${IMG}${slug}-832.jpg`}
        srcSet={`${IMG}${slug}-480.jpg 480w, ${IMG}${slug}-832.jpg 832w`}
        sizes={sizes}
        alt={alt}
        width={832}
        height={1040}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={cn('block h-auto max-w-full', imgClassName)}
      />
    </picture>
  );
}
