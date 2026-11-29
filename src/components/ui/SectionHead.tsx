import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';

interface SectionHeadProps {
  id?: string;
  kicker: string;
  title: string;
  meta?: ReactNode;
  action?: { to: string; label: string };
  as?: 'h1' | 'h2';
}

/**
 * Magazine section opener: heavy rule, section label, display title, and a metadata/action column on the right.
 */
export function SectionHead({ id, kicker, title, meta, action, as: Tag = 'h2' }: SectionHeadProps) {
  return (
    <header className="border-t-2 border-ink pt-4 md:pt-5">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <p className="t-label mb-3 flex items-center gap-2.5 text-meta">
            <span aria-hidden className="size-2 bg-vermilion" />
            {kicker}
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

