import { useState } from 'react';
import { displayName, getBrand, specificOutput, vehicles } from '../../lib/data';
import { ScatterPlot, type ScatterPoint } from './ScatterPlot';
import { ChartTable } from './ChartTable';

type Metric = 'torque' | 'specific';

const metrics: Record<Metric, { label: string; title: string; value: (v: (typeof vehicles)[number]) => number; unit: string; max: number; step: number }> = {
  torque: { label: 'Torque', title: 'N·m', value: (v) => v.torque.nm, unit: 'N·m', max: 700, step: 100 },
  specific: { label: 'PS per litre', title: 'PS per litre', value: specificOutput, unit: 'PS/L', max: 250, step: 50 },
};

/**
 * Power against a second measure the reader picks. One y-axis at a time
 * (never two scales on one plot); a single series, so no legend box. The
 * two extremes on each measure get a direct label.
 */
export function PowerScatter() {
  const [metric, setMetric] = useState<Metric>('torque');
  const m = metrics[metric];
  const points: ScatterPoint[] = vehicles.map((v) => ({
    id: v.slug,
    x: v.power.ps,
    y: m.value(v),
    label: `${getBrand(v.brand).name} ${displayName(v)}`,
    shortLabel: v.model,
    value: `${v.power.ps} PS · ${m.value(v)} ${m.unit}`,
    detail: `${v.year} · ${v.engine.code}, ${(v.engine.displacementCc / 1000).toFixed(1)} L`,
    href: `/inventory/${v.slug}`,
    emphasis: true,
    hollow: v.power.rating === 'gross',
  }));
  const byY = [...points].sort((a, b) => b.y - a.y);
  // The two highest values, plus the lowest where it sits clear of the crowd (torque).
  const labelled = metric === 'torque' ? [byY[0].id, byY[1].id, byY.at(-1)!.id] : [byY[0].id, byY[1].id];

  return (
    <figure className="border border-line bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <figcaption>
          <p className="t-label text-meta">Power against {m.label.toLowerCase()}</p>
          <p className="mt-1 text-lg font-[680] leading-snug [font-stretch:104%]">
            {metric === 'torque' ? 'More power usually brings more torque, but not always' : 'Small engines can work the hardest'}
          </p>
        </figcaption>
        <div role="group" aria-label="Measure on the vertical axis" className="flex border border-line-strong">
          {(Object.keys(metrics) as Metric[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={metric === k}
              onClick={() => setMetric(k)}
              className={`t-label min-h-10 px-3 transition-colors ${metric === k ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'}`}
            >
              {metrics[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <ScatterPlot
          points={points}
          ariaLabel={`Scatter plot of catalogue power against ${m.label.toLowerCase()}. Each dot links to its car.`}
          x={{ min: 0, max: 600, step: 100, title: 'Catalogue power, PS' }}
          y={{ min: 0, max: m.max, step: m.step, title: m.title }}
          labelled={labelled}
        />
      </div>
      <p className="mt-2 text-sm text-meta">Hollow dots are gross ratings from pre-1985 catalogues, which read higher than net figures.</p>

      <ChartTable
        caption={`Catalogue power and ${m.label.toLowerCase()}, every car in the archive`}
        columns={['Car', 'PS', m.label]}
        numeric={[1, 2]}
        rows={byY.map((p) => [p.label, vehicles.find((v) => v.slug === p.id)!.power.ps, p.y])}
      />
    </figure>
  );
}
