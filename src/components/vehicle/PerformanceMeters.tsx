import type { Vehicle } from '../../types';
import { maxPower, maxTorque, num, powerRankOf, specificOutput, vehicles } from '../../lib/data';

const maxSpecific = Math.max(...vehicles.map(specificOutput));

/**
 * Single-series meters placing one car against the most extreme figure in
 * the archive. Values are printed, so the bar is never the only carrier.
 */
export function PerformanceMeters({ vehicle: v }: { vehicle: Vehicle }) {
  const rows = [
    { label: 'Maximum power', value: v.power.ps, unit: 'PS', max: maxPower },
    { label: 'Maximum torque', value: v.torque.nm, unit: 'N·m', max: maxTorque },
    { label: 'Specific output', value: specificOutput(v), unit: 'PS per litre', max: maxSpecific },
  ];
  return (
    <div>
      <ul className="space-y-5">
        {rows.map((r) => (
          <li key={r.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="t-label text-ink-soft">{r.label}</span>
              <span className="t-num text-sm text-meta">
                <span className="text-xl font-[720] text-ink [font-stretch:108%]">{num(r.value)}</span> {r.unit}
              </span>
            </div>
            <div className="relative mt-2 h-1.5 bg-line" role="presentation">
              <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${Math.max(2, (r.value / r.max) * 100)}%` }} />
            </div>
            <p className="t-num mt-1 text-right text-xs text-meta">Archive high: {num(r.max)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t border-line pt-3 text-sm text-ink-soft">
        Ranks <span className="t-num font-[620] text-ink">{powerRankOf(v)}</span> of {vehicles.length} in the archive by
        catalogue power.
        {v.power.rating === 'gross' &&
          ' Its figures are gross ratings, which read higher than the net figures used for later cars, so treat the comparison as approximate.'}
      </p>
    </div>
  );
}
