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
  en: string;
  value: string;
}

/** Rows follow the order of a Japanese catalogue main-specifications table. */
export function specRows(v: Vehicle, mode: 'summary' | 'full'): Row[] {
  const summary: Row[] = [
    { en: 'Year', value: String(v.year) },
    { en: 'Engine', value: engineSummary(v) },
    { en: 'Power', value: formatPowerFull(v) },
    { en: 'Transmission', value: v.transmission.name ? `${formatTransmission(v)} (${v.transmission.name})` : formatTransmission(v) },
    { en: 'Drivetrain', value: v.drivetrainNote ? `${v.drivetrain}, ${v.drivetrainNote}` : v.drivetrain },
    { en: 'Chassis code', value: v.chassisCode },
  ];
  if (mode === 'summary') return summary;
  return [
    { en: 'Manufacturer', value: getBrand(v.brand).name },
    { en: 'Model year', value: `${v.year} (built ${v.productionYears})` },
    { en: 'Chassis code', value: v.chassisCode },
    { en: 'Generation', value: v.generation },
    { en: 'Engine', value: `${v.engine.code}: ${v.engine.layout}` },
    { en: 'Induction', value: v.engine.aspiration },
    { en: 'Displacement', value: formatDisplacement(v) },
    { en: 'Max power', value: formatPowerFull(v) },
    { en: 'Max torque', value: formatTorqueFull(v) },
    { en: 'Transmission', value: v.transmission.name ? `${formatTransmission(v)} (${v.transmission.name})` : formatTransmission(v) },
    { en: 'Drivetrain', value: v.drivetrainNote ? `${v.drivetrain}, ${v.drivetrainNote}` : v.drivetrain },
    { en: 'Engine position', value: v.engineLocation === 'Mid' ? 'Mid-engine' : 'Front-engine' },
    { en: 'Body style', value: v.bodyStyle },
    { en: 'Fuel', value: v.fuel },
    { en: 'Market', value: v.market },
  ];
}

interface SpecTableProps {
  vehicle: Vehicle;
  mode?: 'summary' | 'full';
  className?: string;
  caption?: string;
}

/** Catalogue-style specification list. */
export function SpecTable({ vehicle, mode = 'summary', className = '', caption }: SpecTableProps) {
  const rows = specRows(vehicle, mode);
  const extras = mode === 'full' ? vehicle.specifications : [];
  return (
    <div className={className}>
      {caption && <p className="t-label mb-2 text-meta">{caption}</p>}
      <dl className={mode === 'full' ? 'grid gap-x-10 md:grid-cols-2' : ''}>
        {rows.map((r) => (
          <div key={r.en} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-2.5 text-[0.9375rem] sm:grid-cols-[10rem_1fr]">
            <dt className="t-label self-center leading-tight text-ink-soft">{r.en}</dt>
            <dd className="t-num self-center leading-snug">{r.value}</dd>
          </div>
        ))}
        {extras.map((r) => (
          <div key={r.label} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-2.5 text-[0.9375rem] sm:grid-cols-[10rem_1fr]">
            <dt className="t-label self-center leading-tight text-ink-soft">{r.label}</dt>
            <dd className="t-num self-center leading-snug">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
