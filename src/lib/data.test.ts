import { describe, expect, it } from 'vitest';
import {
  archiveNo,
  eraOf,
  formatPowerFull,
  formatTransmission,
  getVehicle,
  kgfm,
  kw,
  litres,
  relatedVehicles,
  specificOutput,
} from './data';
import { linear, productionSpan, ticks } from '../components/charts/chart-utils';

const nsx = getVehicle('honda-nsx-na1')!;
const hakosuka = getVehicle('nissan-skyline-2000gt-r-kpgc10')!;

describe('formatting', () => {
  it('converts units the way catalogues do', () => {
    expect(kw(280)).toBe(206);
    expect(kgfm(392)).toBe('40.0');
    expect(litres(2568)).toBe('2.6');
    expect(specificOutput(nsx)).toBe(Math.round(280 / 2.977));
  });

  it('formats power, flagging gross ratings', () => {
    expect(formatPowerFull(nsx)).toBe('280 PS (206 kW) at 7,300 rpm');
    expect(formatPowerFull(hakosuka)).toMatch(/, gross$/);
  });

  it('formats archive numbers, eras and gearboxes', () => {
    expect(archiveNo(nsx)).toBe('No. 010');
    expect(eraOf(1999)).toBe('1990s');
    expect(formatTransmission(nsx)).toBe('5-speed manual');
  });

  it('finds related cars without the car itself', () => {
    const related = relatedVehicles(nsx);
    expect(related).toHaveLength(3);
    expect(related.some((v) => v.slug === nsx.slug)).toBe(false);
  });
});

describe('chart helpers', () => {
  it('maps a domain onto pixels', () => {
    const s = linear(0, 100, 50, 250);
    expect(s(0)).toBe(50);
    expect(s(50)).toBe(150);
    expect(s(100)).toBe(250);
  });

  it('produces inclusive, evenly spaced ticks', () => {
    expect(ticks(0, 600, 100)).toEqual([0, 100, 200, 300, 400, 500, 600]);
  });

  it('reads production spans, open-ended ones running to today', () => {
    expect(productionSpan(nsx)).toEqual([1990, 2005]);
    expect(productionSpan(getVehicle('subaru-impreza-22b-sti-version-gc8')!)).toEqual([1998, 1998]);
    const open = productionSpan(getVehicle('toyota-gr-yaris-rz-gxpa16')!);
    expect(open[0]).toBe(2020);
    expect(open[1]).toBeGreaterThanOrEqual(2026);
  });
});
