import { getImage } from '../../lib/data';

interface PhotoProps {
  id: string;
  /** CSS sizes attribute describing the rendered width. */
  sizes: string;
  className?: string;
  /** Above-the-fold images load eagerly with high priority. */
  priority?: boolean;
  /** Override the stored alt text (e.g. empty for decorative duplicates). */
  alt?: string;
  position?: string;
}

/**
 * Responsive photograph from the local library. Renders a plain <img> with a
 * WebP srcset and a blurred placeholder behind it; the parent controls aspect
 * ratio and cropping.
 */
export function Photo({ id, sizes, className = '', priority = false, alt, position }: PhotoProps) {
  const img = getImage(id);
  if (!img) {
    return (
      <div
        role="img"
        aria-label="Photograph unavailable"
        className={`grid place-items-center bg-paper-deep text-meta t-label ${className}`}
      >
        Photograph to come
      </div>
    );
  }
  const largest = img.widths[img.widths.length - 1];
  const srcSet = img.widths.map((w) => `/images/photos/${img.id}-${w}.webp ${w}w`).join(', ');
  const height = Math.round((largest / img.width) * img.height);
  return (
    <img
      src={`/images/photos/${img.id}-${img.widths.includes(1280) ? 1280 : largest}.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={largest}
      height={height}
      alt={alt ?? img.alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      className={`object-cover ${className}`}
      style={{
        objectPosition: position ?? img.focus ?? '50% 55%',
        // Blurred preview behind the photo until it loads; the dominant colour covers the gap before that.
        backgroundColor: img.color,
        backgroundImage: img.lqip ? `url(${img.lqip})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: position ?? img.focus ?? '50% 55%',
      }}
    />
  );
}

const creditCorner = {
  tl: 'left-0 top-0',
  bl: 'bottom-0 left-0',
  br: 'bottom-0 right-0',
} as const;

/**
 * Photo credit that stays hidden until the pointer is over (or focus is
 * inside) the nearest `.credit-host` ancestor, so it never crowds the layout.
 */
export function PhotoCredit({ id, corner = 'bl', className = '' }: { id: string; corner?: keyof typeof creditCorner; className?: string }) {
  const img = getImage(id);
  if (!img) return null;
  return (
    <span
      className={`photo-credit absolute z-10 max-w-[calc(100%-1rem)] bg-ink/80 px-2.5 py-1.5 text-[0.6875rem] leading-snug text-paper ${creditCorner[corner]} ${className}`}
    >
      Photo: {img.credit.author}, {img.credit.license}.{' '}
      <a
        href={img.credit.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="underline decoration-paper/50 underline-offset-2 hover:decoration-current"
      >
        Source<span className="sr-only"> on Wikimedia Commons (opens in a new tab)</span>
      </a>
    </span>
  );
}

/** Photographer + licence line for a library image. */
export function Credit({ id, className = '' }: { id: string; className?: string }) {
  const img = getImage(id);
  if (!img) return null;
  return (
    <span className={className}>
      Photo: {img.credit.author}, {img.credit.license}.{' '}
      <a
        href={img.credit.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="underline decoration-line-strong underline-offset-2 hover:text-vermilion-deep hover:decoration-current"
      >
        Source<span className="sr-only"> on Wikimedia Commons (opens in a new tab)</span>
      </a>
    </span>
  );
}
