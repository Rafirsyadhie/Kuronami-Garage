import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';

interface SectionHeadProps {
  id?: string;
  jp: string;
  jpGloss: string;
  title: string;
  meta?: ReactNode;
  action?: { to: string; label: string };
  as?: 'h1' | 'h2';
}

/**
 * Magazine section opener: heavy rule, Japanese section label with an English
 * gloss, display title, and a metadata/action column on the right.
 */
export function SectionHead({ id, jp, jpGloss, title, meta, action, as: Tag = 'h2' }: SectionHeadProps) {
  return (
    <header className="border-t-2 border-ink pt-4 md:pt-5">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="mb-3 flex items-baseline gap-3 text-sm">
            <span lang="ja" className="font-jp text-base text-vermilion-deep">
              {jp}
            </span>
            <span className="t-label text-meta">{jpGloss}</span>
          </p>
          <Tag id={id} className="t-display text-[clamp(1.9rem,3.6vw,3.25rem)]">
            {title}
          </Tag>
        </div>
        {(meta || action) && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-1">
            {meta && <p className="t-label text-meta t-num">{meta}</p>}
            {action && (
              <Link to={action.to} viewTransition className="link-rule">
                {action.label}
                <ArrowRight aria-hidden size={15} strokeWidth={1.75} />
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

/** Small Japanese label + English gloss pair used inside components. */
export function JpLabel({ jp, en, className = '' }: { jp: string; en: string; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span lang="ja" className="font-jp text-[0.8125rem] text-vermilion-deep">
        {jp}
      </span>
      <span className="t-label text-meta">{en}</span>
    </span>
  );
}
