import { displayName, getBrand, vehicles } from '../../lib/data';
import { ScatterPlot, type ScatterPoint } from './ScatterPlot';
import { ChartTable } from './ChartTable';
import { chartColor } from './chart-utils';

/** Years the voluntary 280 PS limit applied (announced 1989, lifted 2004). */
export const AGREEMENT = { from: 1989, to: 2004, ceiling: 280 };

const sorted = [...vehicles].sort((a, b) => a.year - b.year || a.archiveNo - b.archiveNo);
const atCeiling = (v: (typeof vehicles)[number]) => v.year >= AGREEMENT.from && v.year <= AGREEMENT.to && v.power.ps === AGREEMENT.ceiling;

/**
 * Catalogue power against model year for every car in the archive. Emphasis
 * form: the cars rated exactly 280 PS during the agreement are the story, in
 * the accent; everything else is grey context.
 */
export function AgreementChart({ compact = false }: { compact?: boolean }) {
  const points: ScatterPoint[] = sorted.map((v) => ({
    id: v.slug,
    x: v.year,
    y: v.power.ps,
    label: `${getBrand(v.brand).name} ${displayName(v)}`,
    shortLabel: v.model,
    value: `${v.power.ps} PS${v.power.rating === 'gross' ? ' (gross)' : ''}`,
    detail: `${v.year} · ${v.chassisCode}`,
    href: `/inventory/${v.slug}`,
    emphasis: atCeiling(v),
    hollow: v.power.rating === 'gross',
  }));
  const count = sorted.filter(atCeiling).length;

  return (
    <figure className="border border-line bg-white p-4 sm:p-6">
      <figcaption>
        <p className="t-label text-meta">Catalogue power by model year</p>
        <p className="mt-1 text-lg font-[680] leading-snug [font-stretch:104%]">
          {count} cars in the archive sit exactly on the line
        </p>
      </figcaption>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft" aria-label="Legend">
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: chartColor.accent }} /> Rated 280 PS during the agreement
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: chartColor.muted }} /> Every other car
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-full border-2" style={{ borderColor: chartColor.muted }} /> Gross rating (pre-1985)
        </li>
      </ul>

      <div className="mt-2">
        <ScatterPlot
          points={points}
          ariaLabel="Scatter plot of catalogue power against model year. Each dot links to its car."
          x={{ min: 1965, max: 2025, step: 10, title: 'Model year' }}
          y={{ min: 0, max: 600, step: 100, title: 'PS' }}
          refY={{ value: AGREEMENT.ceiling, label: '280 PS ceiling' }}
          bandX={{ from: AGREEMENT.from, to: AGREEMENT.to, label: `Agreement, ${AGREEMENT.from}–${AGREEMENT.to}` }}
          labelled={['nissan-gt-r-premium-edition-r35', 'lexus-lfa-lfa10', 'suzuki-cappuccino-ea11r']}
          height={compact ? 320 : 380}
        />
      </div>

      <ChartTable
        caption="Catalogue power by model year, every car in the archive"
        columns={['Car', 'Year', 'PS', 'During the agreement']}
        numeric={[1, 2]}
        rows={sorted.map((v) => [
          `${getBrand(v.brand).name} ${displayName(v)}`,
          v.year,
          `${v.power.ps}${v.power.rating === 'gross' ? ' (gross)' : ''}`,
          atCeiling(v) ? 'Rated 280 PS' : v.year >= AGREEMENT.from && v.year <= AGREEMENT.to ? 'Yes' : '—',
        ])}
      />
    </figure>
  );
}
