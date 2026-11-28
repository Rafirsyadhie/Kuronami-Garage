import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { collections, getBrand, vehiclesInCollection } from '../lib/data';
import { Credit, Photo } from '../components/ui/Photo';
import { SectionHead } from '../components/ui/SectionHead';

export default function Collections() {
  useDocumentMeta({
    title: 'Collections',
    description:
      'Five editorial collections organise the Kuronami archive by character and era: The Golden Era, Rare Forms, Timeless Machines, New Blood and Street Legends.',
  });

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead as="h1" jp="コレクション" jpGloss="Collections" title="Editorial collections" meta={`${collections.length} collections`} />
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
        Collections group cars by character rather than by maker. A car can belong to more than one: the RX-7 Spirit R is
        a Golden Era car, a rare run-out edition and a street favourite all at once.
      </p>

      <nav aria-label="Jump to a collection" className="mt-8 flex flex-wrap gap-2">
        {collections.map((c) => (
          <a
            key={c.id}
            href={`#${c.id}`}
            className="inline-flex min-h-10 items-center gap-2 border border-line-strong bg-white px-3 text-sm transition-colors hover:border-ink"
          >
            {c.title}
            <span lang="ja" className="font-jp text-xs text-meta">
              {c.jp}
            </span>
          </a>
        ))}
      </nav>

      <div className="mt-16 space-y-24 md:space-y-32">
        {collections.map((c, i) => {
          const list = vehiclesInCollection(c.id);
          const flip = i % 2 === 1;
          return (
            <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="scroll-mt-28 border-t-2 border-ink pt-6">
              <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                <figure className={`lg:col-span-6 ${flip ? 'lg:order-2' : ''}`}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
                    <Photo id={c.image} sizes="(min-width: 1024px) 46vw, 100vw" className="size-full" />
                    <p lang="ja" className="vertical-jp absolute left-0 top-0 bg-paper px-2.5 py-4 text-2xl">
                      {c.jp}
                    </p>
                  </div>
                  <figcaption className="mt-2 text-xs text-meta">
                    <Credit id={c.image} />
                  </figcaption>
                </figure>

                <div className="lg:col-span-6">
                  <p className="t-label flex items-center gap-3 text-meta">
                    <span className="t-code text-base text-vermilion-deep">{String(i + 1).padStart(2, '0')}</span>
                    {c.category}
                  </p>
                  <h2 id={`${c.id}-title`} className="t-display mt-3 text-[clamp(2rem,3.8vw,3.25rem)]">
                    {c.title}
                  </h2>
                  <p className="t-label mt-2 text-meta">
                    <span lang="ja" className="font-jp normal-case tracking-normal text-ink-soft">
                      {c.jp}
                    </span>{' '}
                    · {c.jpReading}, “{c.jpMeaning}”
                  </p>
                  <p className="mt-5 text-lg leading-relaxed">{c.intro}</p>
                  <p className="mt-4 leading-relaxed text-ink-soft">{c.body}</p>

                  <h3 className="t-label mt-8 border-b border-ink pb-2">
                    In this collection <span className="t-num text-meta">({list.length})</span>
                  </h3>
                  <ul className="grid sm:grid-cols-2 sm:gap-x-6">
                    {list.map((v) => (
                      <li key={v.slug} className="border-b border-line">
                        <Link to={`/inventory/${v.slug}`} viewTransition className="group flex items-baseline justify-between gap-3 py-2.5">
                          <span className="min-w-0 truncate text-[0.9375rem] group-hover:text-vermilion-deep">
                            <span className="text-meta">{getBrand(v.brand).name}</span> {v.model}
                          </span>
                          <span className="t-code shrink-0 text-sm text-vermilion-deep">{v.chassisCode}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to={`/inventory?collection=${c.id}`} viewTransition className="btn btn-primary mt-8">
                    View {list.length} vehicles in the inventory
                    <ArrowRight aria-hidden size={16} className="arrow" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
