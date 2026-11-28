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
 * WebP srcset; the parent controls aspect ratio and cropping.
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
      style={{ objectPosition: position ?? img.focus ?? '50% 55%', backgroundColor: img.color }}
    />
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
