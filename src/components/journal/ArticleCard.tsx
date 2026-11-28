import { Link } from 'react-router';
import type { Article } from '../../types';
import { formatDate, readMinutes } from '../../lib/journal';
import { Photo } from '../ui/Photo';
import { Nb } from '../ui/Nb';

export function ArticleCard({ article: a, headingLevel: H = 'h3' }: { article: Article; headingLevel?: 'h2' | 'h3' }) {
  return (
    <article className="group relative flex h-full flex-col">
      <div className="aspect-[3/2] overflow-hidden bg-paper-deep">
        <Photo id={a.cover} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw" className="zoom-media size-full" />
      </div>
      <p className="t-label mt-4 flex flex-wrap gap-x-3 text-meta">
        <span className="text-vermilion-deep">{a.category}</span>
        <time dateTime={a.date}>{formatDate(a.date)}</time>
        <span>{readMinutes(a)} min</span>
      </p>
      <H className="mt-2 text-[1.3125rem] font-[680] leading-snug [font-stretch:104%] transition-colors group-hover:text-vermilion-deep">
        <Link
          to={`/journal/${a.slug}`}
          viewTransition
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-vermilion-deep"
        >
          <Nb text={a.title} />
        </Link>
      </H>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-meta">{a.dek}</p>
    </article>
  );
}
