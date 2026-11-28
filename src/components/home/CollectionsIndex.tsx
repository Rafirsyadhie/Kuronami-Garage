import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { collections, vehiclesInCollection } from '../../lib/data';
import { Photo } from '../ui/Photo';
import { SectionHead } from '../ui/SectionHead';

/**
 * Collections as a magazine contents page. Hovering or focusing a row swaps
 * the preview plate on wide screens; every row is a real link to the
 * filtered inventory.
 */
export function CollectionsIndex() {
  const [active, setActive] = useState(0);
  const current = collections[active];

  return (
    <section aria-labelledby="collections-title" className="shell mt-24 md:mt-32">
      <SectionHead
        id="collections-title"
        jp="コレクション"
        jpGloss="Collections"
        title="Five ways into the archive"
        meta={`${collections.length} editorial collections`}
        action={{ to: '/collections', label: 'About the collections' }}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <ol className="lg:col-span-7">
          {collections.map((c, i) => {
            const count = vehiclesInCollection(c.id).length;
            const isActive = i === active;
            return (
              <li key={c.id} className="border-b border-line first:border-t first:border-t-transparent">
                <Link
                  to={`/inventory?collection=${c.id}`}
                  viewTransition
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group grid grid-cols-[2.25rem_1fr_auto] items-center gap-x-4 gap-y-3 py-5 transition-colors duration-200 sm:grid-cols-[3rem_1fr_auto] md:py-6 ${
                    isActive ? 'lg:bg-white' : ''
                  }`}
                >
                  <span className="t-code self-start pt-1.5 text-base text-meta sm:text-lg lg:pl-3">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-baseline gap-x-3">
                      <span className="t-display text-[clamp(1.5rem,2.4vw,2.125rem)]">{c.title}</span>
                      <span
                        lang="ja"
                        className={`font-jp text-base transition-colors duration-200 ${isActive ? 'text-vermilion-deep' : 'text-meta'}`}
                      >
                        {c.jp}
                      </span>
                    </span>
                    <span className="t-label mt-1.5 block text-ink-soft">{c.category}</span>
                    <span className="mt-2 block max-w-xl text-[0.9375rem] leading-snug text-meta lg:hidden">{c.intro}</span>
                  </span>
                  <span className="flex items-center gap-3 lg:pr-4">
                    <span className="t-label t-num text-meta">
                      {count} <span className="hidden sm:inline">vehicles</span>
                    </span>
                    <ArrowRight
                      aria-hidden
                      size={18}
                      className={`transition-transform duration-200 group-hover:translate-x-1 ${isActive ? 'lg:text-vermilion-deep' : ''}`}
                    />
                  </span>
                  <span className="col-span-3 block overflow-hidden lg:hidden">
                    <span className="block aspect-[16/9] overflow-hidden bg-paper-deep">
                      <Photo id={c.image} sizes="92vw" alt="" className="size-full" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <aside aria-hidden className="hidden lg:col-span-5 lg:block">
          <div className="sticky top-24">
            <div className="relative aspect-[5/4] overflow-hidden bg-paper-deep">
              {collections.map((c, i) => (
                <div
                  key={c.id}
                  className={`absolute inset-0 transition-opacity duration-500 ease-[var(--ease-out-strong)] ${i === active ? 'opacity-100' : 'opacity-0'}`}
                >
                  <Photo id={c.image} sizes="38vw" alt="" className="size-full" />
                </div>
              ))}
              <p lang="ja" className="vertical-jp absolute left-0 top-0 bg-paper px-2 py-4 text-xl text-ink">
                {current.jp}
              </p>
            </div>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-soft">{current.intro}</p>
            <p className="t-label mt-2 text-meta">
              {current.jpReading}: “{current.jpMeaning}”
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
