/**
 * The Kuronami seal: a square vermilion hanko reading 黒波 ("black wave"),
 * the brand name, set vertically as on a company stamp.
 */
export function Seal({ size = 32, className = '', label = true }: { size?: number; className?: string; label?: boolean }) {
  return (
    <span
      lang="ja"
      aria-hidden={!label}
      aria-label={label ? 'Kuronami seal' : undefined}
      role={label ? 'img' : undefined}
      className={`inline-grid shrink-0 place-items-center bg-vermilion text-white select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <span
        className="font-jp font-[800] leading-none"
        style={{ writingMode: 'vertical-rl', fontSize: size * 0.36, letterSpacing: '0.04em' }}
      >
        黒波
      </span>
    </span>
  );
}

/** Larger rotated stamp used as an editorial mark on sections. */
export function Stamp({ text, sub, className = '' }: { text: string; sub?: string; className?: string }) {
  return (
    <span
      className={`inline-flex flex-col items-center justify-center border-2 border-vermilion px-2.5 py-2 text-vermilion-deep ${className}`}
      style={{ transform: 'rotate(-4deg)' }}
    >
      <span lang="ja" className="font-jp text-xl font-[800] leading-none tracking-[0.12em]">
        {text}
      </span>
      {sub && <span className="t-label mt-1 text-[0.625rem] tracking-[0.14em]">{sub}</span>}
    </span>
  );
}
