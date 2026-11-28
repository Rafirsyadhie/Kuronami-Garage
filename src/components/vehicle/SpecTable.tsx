import type { Vehicle } from '../../types';
import {
  engineSummary,
  formatDisplacement,
  formatPowerFull,
  formatTorqueFull,
  formatTransmission,
  getBrand,
} from '../../lib/data';

interface Row {
  jp: string;
  en: string;
  value: string;
}

/** Rows follow the order of a Japanese catalogue 主要諸元 (main specifications) table. */
export function specRows(v: Vehicle, mode: 'summary' | 'full'): Row[] {
  const summary: Row[] = [
    { jp: '年式', en: 'Year', value: String(v.year) },
    { jp: 'エンジン', en: 'Engine', value: engineSummary(v) },
    { jp: '最高出力', en: 'Power', value: formatPowerFull(v) },
    { jp: '変速機', en: 'Transmission', value: v.transmission.name ? `${formatTransmission(v)} (${v.transmission.name})` : formatTransmission(v) },
    { jp: '駆動方式', en: 'Drivetrain', value: v.drivetrainNote ? `${v.drivetrain}, ${v.drivetrainNote}` : v.drivetrain },
    { jp: '型式', en: 'Chassis code', value: v.chassisCode },
  ];
  if (mode === 'summary') return summary;
  return [
    { jp: 'メーカー', en: 'Manufacturer', value: getBrand(v.brand).name },
    { jp: '年式', en: 'Model year', value: `${v.year} (built ${v.productionYears})` },
    { jp: '型式', en: 'Chassis code', value: v.chassisCode },
    { jp: '世代', en: 'Generation', value: v.generation },
    { jp: 'エンジン型式', en: 'Engine', value: `${v.engine.code}: ${v.engine.layout}` },
    { jp: '吸気方式', en: 'Induction', value: v.engine.aspiration },
    { jp: '総排気量', en: 'Displacement', value: formatDisplacement(v) },
    { jp: '最高出力', en: 'Max power', value: formatPowerFull(v) },
    { jp: '最大トルク', en: 'Max torque', value: formatTorqueFull(v) },
    { jp: '変速機', en: 'Transmission', value: v.transmission.name ? `${formatTransmission(v)} (${v.transmission.name})` : formatTransmission(v) },
    { jp: '駆動方式', en: 'Drivetrain', value: v.drivetrainNote ? `${v.drivetrain}, ${v.drivetrainNote}` : v.drivetrain },
    { jp: 'エンジン配置', en: 'Engine position', value: v.engineLocation === 'Mid' ? 'Mid-engine' : 'Front-engine' },
    { jp: 'ボディ形状', en: 'Body style', value: v.bodyStyle },
    { jp: '燃料', en: 'Fuel', value: v.fuel },
    { jp: '仕向地', en: 'Market', value: v.market },
  ];
}

interface SpecTableProps {
  vehicle: Vehicle;
  mode?: 'summary' | 'full';
  className?: string;
  caption?: string;
}

/** Catalogue-style specification list (諸元) with Japanese and English labels. */
export function SpecTable({ vehicle, mode = 'summary', className = '', caption }: SpecTableProps) {
  const rows = specRows(vehicle, mode);
  const extras = mode === 'full' ? vehicle.specifications : [];
  return (
    <div className={className}>
      {caption && <p className="t-label mb-2 text-meta">{caption}</p>}
      <dl className={mode === 'full' ? 'grid gap-x-10 md:grid-cols-2' : ''}>
        {rows.map((r) => (
          <div key={r.en} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-2.5 text-[0.9375rem] sm:grid-cols-[10rem_1fr]">
            <dt className="flex flex-col leading-tight">
              <span lang="ja" className="font-jp text-[0.75rem] text-meta">
                {r.jp}
              </span>
              <span className="t-label mt-0.5 text-ink-soft">{r.en}</span>
            </dt>
            <dd className="t-num self-center leading-snug">{r.value}</dd>
          </div>
        ))}
        {extras.map((r) => (
          <div key={r.label} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-2.5 text-[0.9375rem] sm:grid-cols-[10rem_1fr]">
            <dt className="flex flex-col leading-tight">
              <span lang="ja" className="font-jp text-[0.75rem] text-meta">
                備考
              </span>
              <span className="t-label mt-0.5 text-ink-soft">{r.label}</span>
            </dt>
            <dd className="t-num self-center leading-snug">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
