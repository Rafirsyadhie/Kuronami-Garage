import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { activeBrands, displayName, getBrand, vehicles, vehiclesByBrand } from '../../lib/data';
import { Photo } from '../ui/Photo';
import { CURRENT_YEAR, chartColor as c, linear, productionSpan, ticks, useWidth } from './chart-utils';
import { AGREEMENT } from './AgreementChart';

const ROW = 46;
// Maker names sit in their own column outside the scrolling plot, so they stay
// in view when a phone scrolls the years sideways.
const M = { top: 34, right: 24, bottom: 34, left: 14 };
const START = 1965;
const MIN_WIDTH = 660;

/**
 * Every car on one time axis, one lane per maker. The thin track is the
 * generation's production span; the dot is the model year in the archive.
 * Dots are links; hover or focus fills the detail card below the chart.
 */
export function TimelineChart() {
  const [ref, measured] = useWidth<HTMLDivElement>(960);
  // ?car=<slug> (linked from each detail page) opens the timeline on that car.
  const [params] = useSearchParams();
  const requested = vehicles.find((x) => x.slug === params.get('car'))?.slug;
  const [active, setActive] = useState<string>(requested ?? vehicles[0].slug);
  const w = Math.max(measured, MIN_WIDTH);
  const height = M.top + activeBrands.length * ROW + M.bottom;
  const sx = linear(START, CURRENT_YEAR, M.left, w - M.right);
  const v = vehicles.find((x) => x.slug === active)!;

  // On narrow screens the chart scrolls sideways: bring the requested car into view.
  useEffect(() => {
    const el = ref.current;
    if (!requested || !el || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = sx(vehicles.find((x) => x.slug === requested)!.year) - el.clientWidth / 2;
    // Re-runs when the measured width settles, so the scroll position uses the real layout.
  }, [requested, measured]);
  const [from, to] = productionSpan(v);

  return (
    <div>
      <div className="flex">
      <div aria-hidden className="relative w-24 shrink-0 sm:w-28" style={{ height }}>
        {activeBrands.map((b, row) => (
          <span
            key={b.id}
            className="absolute right-0 -translate-y-1/2 text-[0.75rem] font-[680] uppercase tracking-[0.02em] text-ink"
            style={{ top: M.top + row * ROW + ROW / 2 }}
          >
            {b.name}
          </span>
        ))}
      </div>
      <div ref={ref} className="-mr-5 min-w-0 flex-1 overflow-x-auto pr-5 [contain:inline-size] md:mr-0 md:pr-0" tabIndex={-1}>
        <svg width={w} height={height} role="group" aria-label="Timeline of every car in the archive, one row per maker. Each dot links to its car." className="block">
          <g aria-hidden>
            <rect x={sx(AGREEMENT.from)} y={M.top - 6} width={sx(AGREEMENT.to) - sx(AGREEMENT.from)} height={height - M.top - M.bottom + 12} fill={c.bandOnPaper} />
            <text x={sx(AGREEMENT.from) + 6} y={M.top - 14} fontSize={11} fill={c.text} className="t-label">
              280 PS agreement
            </text>
            {ticks(1970, 2020, 10).map((yr) => (
              <g key={yr}>
                <line x1={sx(yr)} x2={sx(yr)} y1={M.top - 6} y2={height - M.bottom + 6} stroke={c.grid} />
                <text x={sx(yr)} y={height - 10} textAnchor="middle" fontSize={11} fill={c.text} className="t-num">
                  {yr}
                </text>
              </g>
            ))}
          </g>

          {activeBrands.map((b, row) => {
            const cy = M.top + row * ROW + ROW / 2;
            return (
              <g key={b.id}>
                <line aria-hidden x1={M.left} x2={w - M.right} y1={cy} y2={cy} stroke={c.grid} />
                {/* Production-span tracks: a passive layer under the dots, so overlapping spans never steal the pointer. */}
                <g aria-hidden pointerEvents="none">
                  {vehiclesByBrand(b.id).map((car) => {
                    const [s, e] = productionSpan(car);
                    const isActive = car.slug === active;
                    return (
                      <rect
                        key={car.slug}
                        x={sx(s)}
                        y={cy - 2}
                        width={Math.max(sx(e) - sx(s), 4)}
                        height={4}
                        rx={2}
                        fill={isActive ? c.accent : c.muted}
                        opacity={isActive ? 0.55 : 0.3}
                      />
                    );
                  })}
                </g>
                {vehiclesByBrand(b.id).map((car) => {
                  const isActive = car.slug === active;
                  const cx = sx(car.year);
                  return (
                    <Link
                      key={car.slug}
                      to={`/inventory/${car.slug}`}
                      viewTransition
                      aria-label={`${b.name} ${displayName(car)}, ${car.year}, built ${car.productionYears}`}
                      onPointerEnter={() => setActive(car.slug)}
                      onFocus={() => setActive(car.slug)}
                      className="outline-none"
                    >
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />
                      <circle cx={cx} cy={cy} r={isActive ? 7 : 5} fill={isActive ? c.accent : c.ink} stroke={c.surface} strokeWidth={2} />
                    </Link>
                  );
                })}
                <g aria-hidden pointerEvents="none">
                  {vehiclesByBrand(b.id)
                    .filter((car) => car.slug === active)
                    .map((car) => (
                      <text key={car.slug} x={sx(car.year)} y={cy - 13} textAnchor="middle" fontSize={11} fill={c.ink} className="t-code">
                        {car.chassisCode}
                      </text>
                    ))}
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      </div>
      <p className="t-label mt-2 text-meta md:hidden" aria-hidden>
        Scroll sideways to see every year →
      </p>

      <div aria-live="polite" className="mt-6 grid gap-5 border border-ink bg-white p-4 sm:grid-cols-[14rem_1fr] sm:p-5">
        <span className="block aspect-[4/3] overflow-hidden bg-paper-deep">
          <Photo id={v.image} sizes="224px" alt="" className="size-full" />
        </span>
        <div className="flex flex-col">
          <p className="t-label text-meta">
            {getBrand(v.brand).name} · <span className="t-num">{v.year}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <span className="text-2xl font-[700] leading-tight [font-stretch:104%]">{displayName(v)}</span>
            <span className="t-code text-xl text-vermilion-deep">{v.chassisCode}</span>
          </p>
          <p className="mt-1 text-sm text-meta">
            {v.generation} · built {from}
            {to !== from ? `–${to === CURRENT_YEAR && /present|on/.test(v.productionYears) ? 'today' : to}` : ''}
          </p>
          <p className="mt-3 line-clamp-3 text-[0.9375rem] leading-relaxed text-ink-soft">{v.description}</p>
          <Link to={`/inventory/${v.slug}`} viewTransition className="link-rule mt-auto self-start pt-3">
            Open the {displayName(v)} <ArrowRight aria-hidden size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
