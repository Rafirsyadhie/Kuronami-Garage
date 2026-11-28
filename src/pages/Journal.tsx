import { Link, useSearchParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { articleCategories, articles, featuredArticle, formatDate, readMinutes } from '../lib/journal';
import type { ArticleCategory } from '../types';
import { Credit, Photo } from '../components/ui/Photo';
import { SectionHead } from '../components/ui/SectionHead';
import { Nb } from '../components/ui/Nb';
import { ArticleCard } from '../components/journal/ArticleCard';
import { DemoNote } from '../components/journal/DemoNote';

export default function Journal() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('category');
  const category = articleCategories.includes(raw as ArticleCategory) ? (raw as ArticleCategory) : null;
  const lead = featuredArticle;
  const list = articles.filter((a) => (category ? a.category === category : a.slug !== lead.slug));

  useDocumentMeta({
    title: 'Journal',
    description:
      'The Kuronami Journal: stories on JDM history, Japanese car culture, motorsport heritage and engineering, from the R32 GT-R in Group A to the rotary engine.',
  });

  const setCategory = (c: ArticleCategory | null) => {
    const next = new URLSearchParams(params);
    if (c) next.set('category', c);
    else next.delete('category');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" jp="読み物" jpGloss="The Journal" title="Japanese automotive journal" meta={`${articles.length} stories`} />

      {/* Lead story */}
      <article className="group relative mt-10 grid gap-6 lg:grid-cols-12 lg:gap-10">
        <figure className="lg:col-span-8">
          <div className="aspect-[16/10] overflow-hidden bg-paper-deep">
            <Photo id={lead.cover} priority sizes="(min-width: 1024px) 62vw, 100vw" className="zoom-media size-full" />
          </div>
          <figcaption className="relative z-10 mt-2 text-xs text-meta">
            <Credit id={lead.cover} />
          </figcaption>
        </figure>
        <div className="flex flex-col lg:col-span-4">
          <p className="t-label flex items-center gap-2.5 text-ink-soft">
            <span aria-hidden className="size-2.5 bg-vermilion" /> Lead story
          </p>
          <p className="t-label mt-5 flex flex-wrap gap-x-3 text-meta">
            <span className="text-vermilion-deep">{lead.category}</span>
            <time dateTime={lead.date}>{formatDate(lead.date)}</time>
            <span>{readMinutes(lead)} min read</span>
          </p>
          <h2 className="t-display mt-3 text-[clamp(1.9rem,3vw,2.75rem)] leading-[1.04]">
            <Link
              to={`/journal/${lead.slug}`}
              viewTransition
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-vermilion-deep"
            >
              <Nb text={lead.title} />
            </Link>
          </h2>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft">{lead.dek}</p>
          <p className="link-rule mt-6 lg:mt-auto">
            Read the story <ArrowRight aria-hidden size={15} />
          </p>
        </div>
      </article>

      {/* Category filter */}
      <section aria-labelledby="stories-title" className="mt-20">
        <div className="flex flex-col gap-5 border-t-2 border-ink pt-5 md:flex-row md:items-end md:justify-between">
          <h2 id="stories-title" className="t-display text-[clamp(1.6rem,2.6vw,2.25rem)]">
            {category ? `${category} stories` : 'More stories'}
          </h2>
          <div role="group" aria-label="Filter stories by category" className="flex flex-wrap gap-2">
            {[null, ...articleCategories].map((c) => {
              const active = c === category;
              const count = c ? articles.filter((a) => a.category === c).length : articles.length;
              return (
                <button
                  key={c ?? 'all'}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(c)}
                  className={`inline-flex min-h-10 items-center gap-2 border px-3 text-sm transition-colors duration-150 ${
                    active ? 'border-ink bg-ink text-paper' : 'border-line-strong bg-white hover:border-ink'
                  }`}
                >
                  {c ?? 'All'} <span className={`t-num text-xs ${active ? 'text-paper/70' : 'text-meta'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <li key={a.slug}>
              <ArticleCard article={a} />
            </li>
          ))}
        </ul>
      </section>

      <DemoNote className="mt-20" />
    </div>
  );
}
