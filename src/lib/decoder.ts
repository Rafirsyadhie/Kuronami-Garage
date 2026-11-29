import chassisJson from '../data/chassis.json';
import { vehicles } from './data';
import type { Vehicle } from '../types';

export type SegmentKind = 'engine' | 'drive' | 'body' | 'model' | 'generation' | 'variant';

export interface CodeSegment {
  text: string;
  kind: SegmentKind;
  meaning: string;
}

export interface ChassisEntry {
  segments: CodeSegment[];
  note?: string;
}

export const chassis = chassisJson as Record<string, ChassisEntry>;

export const kindLabel: Record<SegmentKind, string> = {
  engine: 'Engine',
  drive: 'Drivetrain',
  body: 'Body',
  model: 'Model line',
  generation: 'Generation',
  variant: 'Version',
};

/** Every code in the archive, in catalogue order. */
export const codes = vehicles.map((v) => v.chassisCode);

export interface DecodeResult {
  input: string;
  /** Normalised code that was looked up. */
  code: string;
  /** Emissions-regulation prefix that was stripped (E-, GF-, CBA-…), if any. */
  prefix?: string;
  entry?: ChassisEntry;
  vehicle?: Vehicle;
  suggestions: string[];
}

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

export function decode(input: string): DecodeResult {
  // A space between prefix and code counts as the hyphen: "CBA R35" reads as CBA-R35.
  const cleaned = input.trim().toUpperCase().replace(/[\s_]+/g, '-');
  // Japanese registration codes put an emissions tag in front: E-JZA80, GF-S15, CBA-R35.
  const m = /^([0-9A-Z]{1,3})-(.+)$/.exec(cleaned);
  const prefix = m && !chassis[cleaned.replace(/-/g, '')] ? m[1] : undefined;
  const code = (prefix ? m![2] : cleaned).replace(/-/g, '');
  const entry = chassis[code];
  const vehicle = entry ? vehicles.find((v) => v.chassisCode === code) : undefined;
  const suggestions = entry
    ? []
    : codes
        .map((c) => ({ c, d: c.includes(code) || code.includes(c) ? 0 : distance(code, c) }))
        .filter((x) => code.length > 0 && x.d <= (code.length <= 3 ? 1 : 2))
        .sort((a, b) => a.d - b.d)
        .slice(0, 4)
        .map((x) => x.c);
  return { input, code, prefix, entry, vehicle, suggestions };
}
