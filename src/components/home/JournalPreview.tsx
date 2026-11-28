import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { articles, featuredArticle, formatDate, readMinutes } from '../../lib/journal';
import { Photo } from '../ui/Photo';
import { SectionHead } from '../ui/SectionHead';
import { Nb } from '../ui/Nb';

/** Journal preview: one lead story with a photograph, then a contents list. */
export function JournalPreview() {
  const lead = featuredArticle;
  const rest = articles.filter((a) => a.slug !== lead.slug).slice(0, 3);
  return (
    <section aria-labelledby="journal-title" className="shell mt-24 md:mt-32">
      <SectionHead
        id="journal-title"
        jp="読み物"
        jpGloss="The Journal"
        title="Japanese automotive journal"
        meta={`${articles.length} stories`}
        action={{ to: '/journal', label: 'All stories' }}
      />

      <article className="group relative mt-8 grid gap-6 lg:grid-cols-12 lg:gap-10">
        <div className="aspect-[3/2] overflow-hidden bg-paper-deep lg:col-span-7">
          <Photo id={lead.cover} sizes="(min-width: 1024px) 55vw, 100vw" className="zoom-media size-full" />
        </div>
        <div className="flex flex-col lg:col-span-5 lg:py-2">
          <p className="t-label flex flex-wrap gap-x-3 text-meta">
            <span className="text-vermilion-deep">{lead.category}</span>
            <time dateTime={lead.date}>{formatDate(lead.date)}</time>
            <span>{readMinutes(lead)} min read</span>
          </p>
          <h3 className="t-display mt-3 text-[clamp(1.75rem,2.8vw,2.625rem)] leading-[1.05]">
            <Link
              to={`/journal/${lead.slug}`}
              viewTransition
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-vermilion-deep"
            >
              <Nb text={lead.title} />
            </Link>
          </h3>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{lead.dek}</p>
          <p className="link-rule mt-6 lg:mt-auto">
            Read the story <ArrowRight aria-hidden size={15} />
          </p>
        </div>
      </article>

      <ul className="mt-12 grid border-t border-ink md:grid-cols-3">
        {rest.map((a, i) => (
          <li key={a.slug} className={`border-b border-line md:border-b-0 ${i > 0 ? 'md:border-l md:pl-6' : ''} ${i < 2 ? 'md:pr-6' : ''}`}>
            <Link to={`/journal/${a.slug}`} viewTransition className="group block py-5">
              <p className="t-label flex gap-3 text-meta">
                <span className="text-vermilion-deep">{a.category}</span>
                <time dateTime={a.date}>{formatDate(a.date)}</time>
              </p>
              <h3 className="mt-2 text-[1.25rem] font-[680] leading-snug [font-stretch:104%] transition-colors group-hover:text-vermilion-deep">
                <Nb text={a.title} />
              </h3>
              <p className="mt-2 text-[0.9375rem] leading-snug text-meta">{a.dek}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
