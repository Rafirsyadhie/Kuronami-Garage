import { Link, useParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { formatDate, getArticle, readMinutes, relatedArticles } from '../lib/journal';
import { displayName, getBrand, getImage, getVehicle } from '../lib/data';
import type { ArticleBlock, Vehicle } from '../types';
import { Photo, PhotoCredit } from '../components/ui/Photo';
import { SectionHead } from '../components/ui/SectionHead';
import { Nb } from '../components/ui/Nb';
import { ArticleCard } from '../components/journal/ArticleCard';
import { articleJsonLd } from '../lib/structured';
import { AgreementChart } from '../components/charts/AgreementChart';
import NotFound from './NotFound';

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case 'h2':
      return <h2 className="t-display mt-12 text-[clamp(1.5rem,2.4vw,2rem)]">{block.text}</h2>;
    case 'quote':
      return (
        <blockquote className="my-10 border-y border-ink py-6">
          <p className="t-display text-[clamp(1.5rem,2.6vw,2.125rem)] leading-[1.12] [font-stretch:104%]">
            <span aria-hidden className="text-vermilion">“</span>
            {block.text}
            <span aria-hidden className="text-vermilion">”</span>
          </p>
          {block.cite && <cite className="t-label mt-3 block not-italic text-meta">{block.cite}</cite>}
        </blockquote>
      );
    case 'list':
      return (
        <ul className="mt-5 space-y-3">
          {block.items.map((item, i) => (
            <li key={item} className="grid grid-cols-[2.25rem_1fr]">
              <span className="t-code pt-1 text-sm text-vermilion-deep">{String(i + 1).padStart(2, '0')}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case 'chart':
      return (
        <div className="my-10 text-base leading-normal text-ink">
          <AgreementChart compact />
          <Link to="/numbers" viewTransition className="link-rule mt-4">
            More charts in The archive in numbers <ArrowRight aria-hidden size={15} strokeWidth={1.75} />
          </Link>
        </div>
      );
    case 'figure': {
      const img = getImage(block.image);
      return (
        <figure className="my-10">
          <div className="credit-host relative aspect-[3/2] overflow-hidden bg-paper-deep">
            <Photo id={block.image} sizes="(min-width: 1024px) 50vw, 100vw" className="size-full" />
            <PhotoCredit id={block.image} />
          </div>
          {img?.caption && <figcaption className="mt-2 text-sm text-ink-soft">{img.caption}</figcaption>}
        </figure>
      );
    }
    default:
      return <p className="mt-5">{block.text}</p>;
  }
}

function VehicleLink({ v }: { v: Vehicle }) {
  return (
    <Link to={`/inventory/${v.slug}`} viewTransition className="group grid grid-cols-[5rem_1fr] items-center gap-3 border-b border-line py-3">
      <span className="block aspect-[4/3] overflow-hidden bg-paper-deep">
        <Photo id={v.image} sizes="80px" alt="" className="zoom-media size-full" />
      </span>
      <span className="min-w-0">
        <span className="t-label block text-meta">
          {getBrand(v.brand).name} · {v.year}
        </span>
        <span className="block truncate font-[620] leading-snug group-hover:text-vermilion-deep">{displayName(v)}</span>
        <span className="t-code block text-sm text-vermilion-deep">{v.chassisCode}</span>
      </span>
    </Link>
  );
}

export default function Article() {
  const { slug } = useParams();
  const a = getArticle(slug);

  useDocumentMeta({
    title: a ? a.title : 'Story not found',
    description: a ? a.dek : 'This story is not in the Kuronami Journal.',
    image: a?.cover,
    type: 'article',
    jsonLd: a ? articleJsonLd(a, 'Journal') : undefined,
  });

  if (!a) return <NotFound />;

  const vehicles = a.relatedVehicles.map((s) => getVehicle(s)).filter((v): v is Vehicle => Boolean(v));
  const related = relatedArticles(a);

  return (
    <article>
      <header className="shell pt-6 md:pt-10">
        <nav aria-label="Breadcrumb">
          <ol className="t-label flex flex-wrap items-center gap-2 text-meta">
            <li>
              <Link to="/journal" viewTransition className="hover:text-ink">
                Journal
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to={`/journal?category=${a.category}`} viewTransition className="hover:text-ink">
                {a.category}
              </Link>
            </li>
          </ol>
        </nav>
        <div className="mt-6 border-t-2 border-ink pt-6">
          <p className="t-label flex flex-wrap gap-x-4 gap-y-1 text-meta">
            <span className="text-vermilion-deep">{a.category}</span>
            <time dateTime={a.date}>{formatDate(a.date)}</time>
            <span>{readMinutes(a)} min read</span>
            <span>{a.author}</span>
          </p>
          <h1 className="t-display mt-4 max-w-5xl text-[clamp(2.1rem,4.6vw,4rem)] leading-[1.02]"><Nb text={a.title} /></h1>
          <p className="mt-5 max-w-3xl text-xl leading-relaxed text-ink-soft">{a.dek}</p>
        </div>
      </header>

      <figure className="shell mt-10">
        <div className="credit-host relative aspect-[16/10] overflow-hidden bg-paper-deep md:aspect-[2/1]">
          <Photo id={a.cover} priority sizes="(min-width: 1440px) 1344px, 100vw" className="size-full" />
          <PhotoCredit id={a.cover} />
        </div>
        {getImage(a.cover)?.caption && <figcaption className="mt-2 text-sm text-ink-soft">{getImage(a.cover)?.caption}</figcaption>}
      </figure>

      <div className="shell mt-12 grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="text-[1.125rem] leading-[1.75] text-ink-soft lg:col-span-7 lg:col-start-2 [&>p:first-child]:dropcap [&>p:first-child]:text-ink">
          {a.blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </div>

        <aside aria-labelledby="in-story" className="lg:col-span-3 lg:col-start-10">
          <div className="lg:sticky lg:top-32">
            <h2 id="in-story" className="t-label border-b-2 border-ink pb-2">
              Cars in this story
            </h2>
            {vehicles.map((v) => (
              <VehicleLink key={v.slug} v={v} />
            ))}
          </div>
        </aside>
      </div>

      <section aria-labelledby="more-title" className="shell mt-section">
        <SectionHead id="more-title" kicker="Related" title="Keep reading" action={{ to: '/journal', label: 'All stories' }} />
        <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <li key={r.slug}>
              <ArticleCard article={r} />
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
