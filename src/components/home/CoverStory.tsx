import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { archiveNo, coverVehicle as v, displayName, getBrand, getImage } from '../../lib/data';
import { Credit, Photo } from '../ui/Photo';
import { SectionHead } from '../ui/SectionHead';
import { Nb } from '../ui/Nb';
import { SpecTable } from '../vehicle/SpecTable';
import { CompareToggle } from '../vehicle/CompareToggle';

/** The featured vehicle as a two-page magazine spread. */
export function CoverStory() {
  const brand = getBrand(v.brand);
  const spreadImage = v.gallery[0] ?? v.image;
  return (
    <section aria-labelledby="feature-title" className="shell mt-24 md:mt-32">
      <SectionHead
        id="feature-title"
        jp="特集"
        jpGloss="Featured vehicle"
        title="The cover car, up close"
        meta={archiveNo(v)}
        action={{ to: `/inventory/${v.slug}`, label: 'Full profile' }}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-0">
        <figure className="reveal lg:col-span-7 lg:pr-10">
          <div className="aspect-[3/2] overflow-hidden bg-paper-deep">
            <Photo id={spreadImage} sizes="(min-width: 1024px) 55vw, 100vw" className="size-full" />
          </div>
          <figcaption className="mt-3 flex flex-col gap-1 text-sm text-meta sm:flex-row sm:justify-between sm:gap-6">
            <span className="text-ink-soft">{getImage(spreadImage)?.caption}</span>
            <Credit id={spreadImage} className="shrink-0" />
          </figcaption>
        </figure>

        <div className="lg:col-span-5 lg:border-l lg:border-line lg:pl-10">
          <p className="t-label flex items-center gap-2 text-meta">
            <span lang="ja" className="font-jp normal-case tracking-normal text-vermilion-deep">
              {brand.jp}
            </span>
            {brand.name} <span aria-hidden>·</span> <span className="t-num">{v.year}</span>
          </p>
          <h3 className="t-display mt-2 text-[clamp(1.75rem,2.6vw,2.5rem)]"><Nb text={displayName(v)} /></h3>
          <p className="mt-1 text-meta">{v.generation}</p>

          <p className="dropcap mt-6 text-[1.0625rem] leading-relaxed">{v.history[0]}</p>

          <ol className="mt-6 space-y-3">
            {v.annotations.slice(1).map((a, i) => (
              <li key={a} className="grid grid-cols-[2rem_1fr] text-[0.9375rem] leading-snug">
                <span className="t-code text-sm text-vermilion-deep">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-ink-soft">{a}</span>
              </li>
            ))}
          </ol>

          <SpecTable vehicle={v} className="mt-8" caption="諸元 · Specification" />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={`/inventory/${v.slug}`} viewTransition className="btn btn-primary">
              View the full profile
              <ArrowRight aria-hidden size={16} className="arrow" />
            </Link>
            <Link to={`/contact?vehicle=${v.slug}`} viewTransition className="btn btn-ghost">
              Inquire
            </Link>
            <CompareToggle vehicle={v} />
          </div>
        </div>
      </div>
    </section>
  );
}
