const IMG = './img/';

/** Responsive Bild: WebP mit JPEG-Fallback, Breiten 480/832, lazy geladen. */
export function Picture({
  slug,
  alt,
  sizes = '(max-width: 700px) 92vw, 420px',
  className,
  eager = false,
}: {
  slug: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <picture className={className}>
      <source type="image/webp" srcSet={`${IMG}${slug}-480.webp 480w, ${IMG}${slug}-832.webp 832w`} sizes={sizes} />
      <img
        src={`${IMG}${slug}-832.jpg`}
        srcSet={`${IMG}${slug}-480.jpg 480w, ${IMG}${slug}-832.jpg 832w`}
        sizes={sizes}
        alt={alt}
        width={832}
        height={1180}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </picture>
  );
}
