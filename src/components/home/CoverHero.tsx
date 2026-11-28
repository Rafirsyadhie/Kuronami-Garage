import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { activeBrands, archiveNo, collections, coverVehicle as v, formatDisplacement, site, vehicles } from '../../lib/data';
import { articles } from '../../lib/journal';
import { Photo } from '../ui/Photo';

/**
 * Magazine-cover hero: nameplate, issue box, cover photograph with a
 * catalogue plate and a vertical Japanese cover line, plus real cover lines
 * that link into the journal.
 */
export function CoverHero() {
  const coverLines = articles.filter((a) => a.slug !== site.cover.article).slice(0, 3);
  const plate = [
    { jp: '型式', en: 'Chassis', value: v.chassisCode },
    { jp: 'エンジン', en: 'Engine', value: v.engine.code },
    { jp: '排気量', en: 'Capacity', value: formatDisplacement(v) },
    { jp: '最高出力', en: 'Power', value: `${v.power.ps} PS` },
  ];

  return (
    <section aria-labelledby="cover-headline" className="shell pt-6 md:pt-9">
      {/* Nameplate */}
      <div className="relative pb-4">
        <h1
          className="anim-rise text-[clamp(2.5rem,6vw,5.25rem)] font-[830] uppercase leading-[0.86] tracking-[-0.012em] [font-stretch:125%]"
          style={{ ['--d' as string]: '60ms' }}
        >
          Kuronami<span className="hidden sm:inline"> </span>
          <br className="sm:hidden" />
          Garage
        </h1>
        <div className="anim-rise mt-3 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2" style={{ ['--d' as string]: '140ms' }}>
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-[1.0625rem] font-[560] [font-stretch:96%] md:text-lg">{site.tagline}</span>
            <span lang="ja" className="font-jp text-sm tracking-[0.2em] text-meta">
              {site.taglineJp}
            </span>
          </p>
          <dl className="t-label t-num hidden items-baseline gap-x-6 text-meta md:flex">
            {[
              ['On file', `${vehicles.length} cars`],
              ['Makers', String(activeBrands.length)],
              ['Collections', String(collections.length)],
            ].map(([k, val]) => (
              <div key={k} className="flex items-baseline gap-2">
                <dt>{k}</dt>
                <dd className="text-[0.8125rem] font-[700] text-ink">{val}</dd>
              </div>
            ))}
          </dl>
        </div>
        <span aria-hidden className="anim-draw absolute inset-x-0 bottom-0 h-[2px] bg-ink" style={{ ['--d' as string]: '0ms' }} />
      </div>

      <div className="grid gap-6 pt-6 lg:grid-cols-12 lg:gap-10 lg:pt-8">
        {/* Cover photograph */}
        <div className="relative lg:order-2 lg:col-span-8">
          <div className="anim-unveil relative aspect-[4/3] overflow-hidden bg-paper-deep sm:aspect-[16/10] lg:aspect-auto lg:h-[min(40rem,calc(100svh-15.5rem))] lg:min-h-[30rem]">
            <Photo id={v.image} priority sizes="(min-width: 1024px) 64vw, 100vw" className="size-full" position="50% 58%" />
          </div>
          <p
            lang="ja"
            className="vertical-jp absolute right-0 top-0 hidden bg-paper px-2 py-4 text-[0.9375rem] text-ink sm:block"
          >
            {site.taglineJp}
          </p>
          <dl className="grid grid-cols-2 gap-px border border-ink bg-line sm:grid-cols-4 lg:absolute lg:bottom-0 lg:left-0 lg:w-[min(36rem,80%)] lg:border-b-0 lg:border-l-0">
            {plate.map((p) => (
              <div key={p.en} className="bg-paper px-3 py-2.5">
                <dt className="flex items-baseline gap-1.5">
                  <span lang="ja" className="font-jp text-[0.6875rem] text-vermilion-deep">
                    {p.jp}
                  </span>
                  <span className="t-label text-[0.625rem] text-meta">{p.en}</span>
                </dt>
                <dd className="t-num mt-0.5 text-[0.9375rem] font-[640]">{p.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Cover story */}
        <div className="flex flex-col lg:order-1 lg:col-span-4">
          <p className="t-label anim-rise flex items-center gap-2.5 text-ink-soft" style={{ ['--d' as string]: '240ms' }}>
            <span aria-hidden className="size-2.5 bg-vermilion" />
            {site.cover.kicker} <span aria-hidden>·</span> <span className="t-num">{archiveNo(v)}</span>
          </p>
          <p
            className="t-code anim-rise mt-4 text-[clamp(3.25rem,6.2vw,5.25rem)] text-ink"
            style={{ ['--d' as string]: '320ms' }}
            aria-label={`Chassis code ${v.chassisCode}`}
          >
            {v.chassisCode}
          </p>
          <h2
            id="cover-headline"
            className="t-display anim-rise mt-5 text-[clamp(1.75rem,2.5vw,2.375rem)] leading-[1.04]"
            style={{ ['--d' as string]: '400ms' }}
          >
            {site.cover.headline}
          </h2>
          <p className="anim-rise mt-4 max-w-[34rem] text-[1.0625rem] leading-relaxed text-ink-soft" style={{ ['--d' as string]: '480ms' }}>
            {site.cover.dek}
          </p>
          <div className="anim-rise mt-7 flex flex-wrap gap-3" style={{ ['--d' as string]: '560ms' }}>
            <Link to="/inventory" viewTransition className="btn btn-primary">
              Explore inventory
              <ArrowRight aria-hidden size={16} className="arrow" />
            </Link>
            <Link to="/journal" viewTransition className="btn btn-ghost">
              Read the journal
            </Link>
          </div>

          <div className="anim-rise mt-10 border-t border-ink pt-4 lg:mt-auto" style={{ ['--d' as string]: '640ms' }}>
            <h3 className="t-label mb-2 flex items-baseline gap-2 text-meta">
              <span lang="ja" className="font-jp normal-case tracking-normal text-vermilion-deep">
                今号の特集
              </span>
              Also in this issue
            </h3>
            <ul>
              {coverLines.map((a) => (
                <li key={a.slug} className="border-b border-line last:border-0">
                  <Link
                    to={`/journal/${a.slug}`}
                    viewTransition
                    className="group flex items-baseline justify-between gap-4 py-2.5 transition-colors hover:text-vermilion-deep"
                  >
                    <span>
                      <span className="t-label mr-2 text-meta">{a.category}</span>
                      <span className="font-[560] leading-snug">{a.title.split(':')[0]}</span>
                    </span>
                    <ArrowRight aria-hidden size={15} className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
