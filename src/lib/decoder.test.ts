import { describe, expect, it } from 'vitest';
import { chassis, codes, decode } from './decoder';
import { vehicles } from './data';

describe('decode', () => {
  it('explains every code in the archive, and the parts spell the code', () => {
    for (const code of codes) {
      const r = decode(code);
      expect(r.entry, code).toBeDefined();
      expect(r.entry!.segments.map((s) => s.text).join('')).toBe(code);
      expect(r.vehicle?.chassisCode).toBe(code);
    }
    expect(Object.keys(chassis).sort()).toEqual(vehicles.map((v) => v.chassisCode).sort());
  });

  it('is case-insensitive and trims', () => {
    expect(decode('  bnr32 ').code).toBe('BNR32');
  });

  it('recognises emissions prefixes typed with a hyphen or a space', () => {
    for (const input of ['E-JZA80', 'e-jza80', 'E JZA80']) {
      const r = decode(input);
      expect(r.prefix, input).toBe('E');
      expect(r.code).toBe('JZA80');
      expect(r.entry).toBeDefined();
    }
    expect(decode('CBA-R35').prefix).toBe('CBA');
  });

  it('does not mistake a code with its own hyphen-free form for a prefix', () => {
    // "BNR-32" is the code with a stray hyphen, not prefix "BNR".
    const r = decode('BNR-32');
    expect(r.prefix).toBeUndefined();
    expect(r.code).toBe('BNR32');
  });

  it('suggests close codes for unknown input instead of guessing', () => {
    const r = decode('JZA70');
    expect(r.entry).toBeUndefined();
    expect(r.suggestions).toContain('JZA80');
    expect(decode('FD3').suggestions).toEqual(['FD3S']);
    expect(decode('XYZ123').suggestions).toEqual([]);
  });
});
