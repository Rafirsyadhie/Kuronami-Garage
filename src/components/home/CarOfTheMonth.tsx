import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { archiveNo, displayName, getBrand, litres, monthVehicle as v, site } from '../../lib/data';
import { Credit, Photo } from '../ui/Photo';

/**
 * Car of the Month: a full-bleed photograph with an overlapping data panel,
 * deliberately unlike the catalogue grid.
 */
export function CarOfTheMonth() {
  const brand = getBrand(v.brand);
  const stats = [
    { value: String(v.power.ps), unit: 'PS', label: `at ${v.power.rpm} rpm` },
    { value: litres(v.engine.displacementCc), unit: 'L', label: v.engine.layout.split(',')[0] },
    {
      value: v.engineLocation === 'Mid' ? 'MR' : v.drivetrain,
      unit: '',
      label: v.engineLocation === 'Mid' ? 'Mid-engine, rear drive' : `Front-engine, ${v.drivetrain}`,
    },
  ];

  return (
    <section aria-labelledby="month-title" className="mt-24 md:mt-32">
      <div className="relative">
        <div className="relative h-[clamp(20rem,52vw,44rem)] overflow-hidden bg-paper-deep">
          <Photo id={v.image} sizes="100vw" className="size-full" position="50% 60%" />
        </div>

        <div className="shell relative -mt-24 md:-mt-40">
          <div className="grid gap-px bg-ink md:ml-auto md:max-w-[52rem] md:grid-cols-[auto_1fr]">
            <div className="hidden items-start justify-center bg-ink px-4 py-6 text-paper md:flex">
              <p lang="ja" className="vertical-jp text-2xl">
                今月の一台
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8 md:p-10">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <p className="t-label flex items-center gap-2.5 text-ink-soft">
                  <span aria-hidden className="size-2.5 bg-vermilion" />
                  Car of the month <span aria-hidden>·</span> {site.issue.month} {site.issue.year}
                </p>
                <p className="t-label t-num text-meta">{archiveNo(v)}</p>
              </div>
              <p lang="ja" className="mt-1 font-jp text-sm text-meta md:hidden">
                今月の一台
              </p>

              <h2 id="month-title" className="t-display mt-5 text-[clamp(2rem,4vw,3.5rem)]">
                {brand.name} {displayName(v)}
              </h2>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-4 text-meta">
                <span className="t-num">{v.year}</span>
                <span className="t-code text-xl text-vermilion-deep">{v.chassisCode}</span>
                <span>{v.generation}</span>
              </p>

              <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">{site.monthNote}</p>

              <dl className="mt-7 grid grid-cols-3 border-y border-line">
                {stats.map((s, i) => (
                  <div key={s.label} className={`py-4 ${i ? 'border-l border-line pl-4 sm:pl-6' : 'pr-4'}`}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd>
                      <span className="t-num block text-[clamp(1.75rem,3.4vw,2.75rem)] font-[760] leading-none [font-stretch:112%]">
                        {s.value}
                        {s.unit && <span className="ml-1 text-base font-[600] text-meta">{s.unit}</span>}
                      </span>
                      <span className="t-label mt-2 block text-meta" aria-hidden>
                        {s.label}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-3">
                  <Link to={`/inventory/${v.slug}`} viewTransition className="btn btn-primary">
                    View the {displayName(v)}
                    <ArrowRight aria-hidden size={16} className="arrow" />
                  </Link>
                  <Link to={`/contact?vehicle=${v.slug}`} viewTransition className="btn btn-ghost">
                    Inquire
                  </Link>
                </div>
                <Credit id={v.image} className="text-xs text-meta" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
