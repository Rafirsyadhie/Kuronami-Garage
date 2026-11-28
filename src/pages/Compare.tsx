import { useId } from 'react';
import { Link } from 'react-router';
import { X } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { COMPARE_LIMIT, useCompare } from '../lib/compare';
import {
  activeBrands,
  archiveNo,
  displayName,
  engineLayoutShort,
  formatTransmission,
  getBrand,
  num,
  specificOutput,
  vehicles as allVehicles,
  vehiclesByBrand,
} from '../lib/data';
import type { Vehicle } from '../types';
import { Photo } from '../components/ui/Photo';
import { SectionHead } from '../components/ui/SectionHead';

interface Row {
  label: string;
  jp: string;
  value: (v: Vehicle) => string;
  /** Numeric accessor: the highest value in the row is marked. */
  metric?: (v: Vehicle) => number;
}

const rows: Row[] = [
  { label: 'Model year', jp: '年式', value: (v) => String(v.year) },
  { label: 'Chassis code', jp: '型式', value: (v) => v.chassisCode },
  { label: 'Engine', jp: 'エンジン', value: (v) => `${v.engine.code}, ${engineLayoutShort(v)}` },
  { label: 'Induction', jp: '吸気方式', value: (v) => v.engine.aspiration },
  { label: 'Displacement', jp: '総排気量', value: (v) => `${num(v.engine.displacementCc)} cc`, metric: (v) => v.engine.displacementCc },
  {
    label: 'Horsepower',
    jp: '最高出力',
    value: (v) => `${v.power.ps} PS at ${v.power.rpm} rpm${v.power.rating === 'gross' ? ' (gross)' : ''}`,
    metric: (v) => v.power.ps,
  },
  {
    label: 'Torque',
    jp: '最大トルク',
    value: (v) => `${v.torque.nm} N·m at ${v.torque.rpm} rpm${v.torque.rating === 'gross' ? ' (gross)' : ''}`,
    metric: (v) => v.torque.nm,
  },
  { label: 'Specific output', jp: 'リッター出力', value: (v) => `${specificOutput(v)} PS per litre`, metric: specificOutput },
  { label: 'Transmission', jp: '変速機', value: (v) => (v.transmission.name ? `${formatTransmission(v)} (${v.transmission.name})` : formatTransmission(v)) },
  { label: 'Drivetrain', jp: '駆動方式', value: (v) => (v.drivetrainNote ? `${v.drivetrain}, ${v.drivetrainNote}` : v.drivetrain) },
  { label: 'Engine position', jp: 'エンジン配置', value: (v) => `${v.engineLocation}-engine` },
  { label: 'Body style', jp: 'ボディ形状', value: (v) => v.bodyStyle },
];

function SlotSelect({ index, current }: { index: number; current?: Vehicle }) {
  const id = useId();
  const { place, slugs } = useCompare();
  return (
    <div>
      <label htmlFor={id} className="t-label mb-1.5 block text-meta">
        {current ? `Slot ${index + 1}: change vehicle` : `Slot ${index + 1}: add a vehicle`}
      </label>
      <select
        id={id}
        value={current?.slug ?? ''}
        onChange={(e) => e.target.value && place(index, e.target.value)}
        className="field select-field min-h-11 text-sm"
      >
        <option value="">Choose a vehicle…</option>
        {activeBrands.map((b) => (
          <optgroup key={b.id} label={b.name}>
            {vehiclesByBrand(b.id).map((v) => (
              <option key={v.slug} value={v.slug} disabled={slugs.includes(v.slug) && v.slug !== current?.slug}>
                {displayName(v)} ({v.chassisCode}, {v.year})
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

export default function Compare() {
  const { vehicles, remove, clear } = useCompare();

  useDocumentMeta({
    title: 'Compare vehicles',
    description: `Compare up to ${COMPARE_LIMIT} Japanese performance cars side by side: engine, displacement, horsepower, torque, transmission, drivetrain and chassis code.`,
  });

  const slots = Array.from({ length: COMPARE_LIMIT }, (_, i) => vehicles[i]);
  const best = (r: Row) => (r.metric && vehicles.length > 1 ? Math.max(...vehicles.map(r.metric)) : null);
  const hasGross = vehicles.some((v) => v.power.rating === 'gross');

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead
        as="h1"
        jp="比較"
        jpGloss="Comparison"
        title="Compare vehicles"
        meta={`${vehicles.length} of ${COMPARE_LIMIT} selected`}
      />
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <p className="max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
          Choose up to three cars from the {allVehicles.length} in the archive. Pick them here, or use “Compare” on any card
          in the <Link to="/inventory" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-vermilion-deep">inventory</Link>. Your selection is kept on this device.
        </p>
        {vehicles.length > 0 && (
          <button type="button" onClick={clear} className="btn btn-ghost">
            Clear comparison
          </button>
        )}
      </div>

      {vehicles.length === 0 && (
        <div className="mt-8 border border-dashed border-line-strong bg-white px-6 py-8 text-center">
          <p lang="ja" className="font-jp text-2xl text-vermilion-deep">
            未選択
          </p>
          <p className="mt-2 text-ink-soft">No vehicles selected yet. Use the menus below or browse the inventory.</p>
        </div>
      )}

      <p className="t-label mt-8 text-meta md:hidden" aria-hidden>
        Scroll sideways to see every vehicle →
      </p>
      <div className="mt-3 -mx-5 overflow-x-auto px-5 pb-4 md:mx-0 md:mt-8 md:px-0" tabIndex={0} role="region" aria-label="Comparison table, scrolls sideways on small screens">
        <table className="w-full min-w-[40rem] table-fixed border-collapse text-left md:min-w-[46rem]">
          <caption className="sr-only">Specifications of the selected vehicles side by side</caption>
          <colgroup>
            <col className="w-[6.75rem] md:w-[12rem]" />
            {slots.map((_, i) => (
              <col key={i} />
            ))}
          </colgroup>
          <thead>
            <tr className="align-top">
              <td className="sticky left-0 z-10 bg-paper" />
              {slots.map((v, i) => (
                <th key={i} scope="col" className="border-l border-line px-3 pb-5 font-normal md:px-4">
                  {v ? (
                    <div>
                      <div className="relative aspect-[4/3] overflow-hidden bg-paper-deep">
                        <Photo id={v.image} sizes="(min-width: 1024px) 26vw, 40vw" className="size-full" />
                        <button
                          type="button"
                          onClick={() => remove(v.slug)}
                          className="absolute right-0 top-0 grid size-10 place-items-center bg-paper text-ink transition-colors hover:bg-ink hover:text-paper"
                          aria-label={`Remove ${v.fullName} from comparison`}
                        >
                          <X aria-hidden size={18} />
                        </button>
                      </div>
                      <p className="t-label t-num mt-3 text-meta">
                        {archiveNo(v)} · {getBrand(v.brand).name}
                      </p>
                      <Link to={`/inventory/${v.slug}`} viewTransition className="mt-1 block text-lg font-[680] leading-tight [font-stretch:104%] hover:text-vermilion-deep">
                        {displayName(v)}
                      </Link>
                      <div className="mt-3">
                        <SlotSelect index={i} current={v} />
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] flex-col justify-end border border-dashed border-line-strong bg-white/60 p-3">
                      <SlotSelect index={Math.min(i, vehicles.length)} />
                    </div>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const top = best(r);
              return (
                <tr key={r.label} className="border-t border-line">
                  <th scope="row" className="sticky left-0 z-10 bg-paper py-3 pr-3 align-top font-normal">
                    <span lang="ja" className="block font-jp text-xs text-meta">
                      {r.jp}
                    </span>
                    <span className="t-label text-ink-soft">{r.label}</span>
                  </th>
                  {slots.map((v, i) => {
                    const isTop = v && top !== null && r.metric && r.metric(v) === top;
                    return (
                      <td key={i} className="t-num border-l border-line px-3 py-3 align-top text-[0.9375rem] leading-snug md:px-4">
                        {v ? (
                          <span className={isTop ? 'font-[680] text-ink' : ''}>
                            {r.label === 'Chassis code' ? <span className="t-code text-lg text-vermilion-deep">{r.value(v)}</span> : r.value(v)}
                            {isTop && (
                              <span className="t-label ml-2 inline-block bg-vermilion-deep px-1.5 py-0.5 align-middle text-[0.625rem] text-white">
                                Highest
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-line-strong" aria-label="Empty slot">
                            —
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {hasGross && (
        <p className="mt-4 max-w-3xl text-sm text-meta">
          Figures marked “gross” come from pre-1985 Japanese catalogues, which quoted gross output. They read higher than the
          net figures used for later cars, so compare them with care.
        </p>
      )}
    </div>
  );
}
