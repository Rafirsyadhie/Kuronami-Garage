import { describe, expect, it } from 'vitest';
import { getVehicle, vehicles } from './data';
import {
  activeFilterCount,
  applyFilters,
  facetCounts,
  matchesQuery,
  parseFilters,
  parseSort,
  parseView,
  sortVehicles,
  withParam,
} from './inventory';

const params = (q: string) => new URLSearchParams(q);
const slugs = (list: { slug: string }[]) => list.map((v) => v.slug);

describe('URL state', () => {
  it('parses comma lists, trimming blanks', () => {
    const f = parseFilters(params('brand=nissan,%20mazda,&era=1990s&q=gtr'));
    expect(f.brand).toEqual(['nissan', 'mazda']);
    expect(f.era).toEqual(['1990s']);
    expect(f.q).toBe('gtr');
    expect(f.collection).toEqual([]);
  });

  it('falls back to defaults for unknown sort and view values', () => {
    expect(parseSort(params('sort=bogus'))).toBe('archive');
    expect(parseSort(params('sort=power-desc'))).toBe('power-desc');
    expect(parseView(params('view=list'))).toBe('list');
    expect(parseView(params('view=tiles'))).toBe('grid');
  });

  it('counts the search as one active filter', () => {
    expect(activeFilterCount(parseFilters(params('brand=nissan,mazda&q=turbo')))).toBe(3);
    expect(activeFilterCount(parseFilters(params('q=%20%20')))).toBe(0);
  });

  it('writes filters back and drops empty keys', () => {
    const next = withParam(params('brand=nissan&sort=year-asc'), 'brand', []);
    expect(next.has('brand')).toBe(false);
    expect(next.get('sort')).toBe('year-asc');
    expect(withParam(next, 'drive', ['AWD', 'RWD']).get('drive')).toBe('AWD,RWD');
  });
});

describe('search', () => {
  const nsx = getVehicle('honda-nsx-na1')!;
  const evo = getVehicle('mitsubishi-lancer-evolution-vi-tommi-makinen-edition')!;
  const r32 = getVehicle('nissan-skyline-gt-r-bnr32')!;

  it('ignores hyphens and case, so "gtr" finds GT-R', () => {
    expect(matchesQuery(r32, 'gtr')).toBe(true);
    expect(matchesQuery(r32, 'GT-R')).toBe(true);
  });

  it('ignores diacritics, so "makinen" finds Mäkinen', () => {
    expect(matchesQuery(evo, 'makinen')).toBe(true);
  });

  it('matches chassis and engine codes, and needs every token', () => {
    expect(matchesQuery(nsx, 'na1')).toBe(true);
    expect(matchesQuery(nsx, 'c30a')).toBe(true);
    expect(matchesQuery(nsx, 'honda turbo')).toBe(false);
    expect(matchesQuery(nsx, '')).toBe(true);
  });
});

describe('faceted filtering', () => {
  it('ORs values within a facet and ANDs across facets', () => {
    const both = applyFilters(parseFilters(params('brand=nissan,mazda')));
    expect(both.every((v) => v.brand === 'nissan' || v.brand === 'mazda')).toBe(true);
    const awdNissan = applyFilters(parseFilters(params('brand=nissan&drive=AWD')));
    expect(awdNissan.length).toBeGreaterThan(0);
    expect(awdNissan.every((v) => v.brand === 'nissan' && v.drivetrain === 'AWD')).toBe(true);
  });

  it('counts each facet against every other active filter but not itself', () => {
    const f = parseFilters(params('brand=mazda'));
    const brandCounts = facetCounts(f, 'brand');
    // The brand facet ignores its own selection, so other makers still show their totals.
    expect(brandCounts.get('nissan')).toBe(vehicles.filter((v) => v.brand === 'nissan').length);
    const driveCounts = facetCounts(f, 'drive');
    const mazdaRwd = vehicles.filter((v) => v.brand === 'mazda' && v.drivetrain === 'RWD').length;
    expect(driveCounts.get('RWD')).toBe(mazdaRwd);
    expect(driveCounts.get('AWD') ?? 0).toBe(0);
  });

  it('returns nothing when filters exclude everything', () => {
    expect(applyFilters(parseFilters(params('brand=suzuki&drive=AWD')))).toEqual([]);
  });
});

describe('sorting', () => {
  it('keeps catalogue order by default', () => {
    const sorted = sortVehicles([...vehicles].reverse(), 'archive');
    expect(sorted.map((v) => v.archiveNo)).toEqual([...vehicles].map((v) => v.archiveNo).sort((a, b) => a - b));
  });

  it('sorts by power with archive number as the tie-break', () => {
    const sorted = sortVehicles(vehicles, 'power-desc');
    expect(sorted[0].power.ps).toBe(Math.max(...vehicles.map((v) => v.power.ps)));
    const at280 = sorted.filter((v) => v.power.ps === 280).map((v) => v.archiveNo);
    expect(at280).toEqual([...at280].sort((a, b) => a - b));
  });

  it('sorts by year both ways and does not mutate its input', () => {
    const input = [...vehicles];
    const asc = sortVehicles(input, 'year-asc');
    expect(asc[0].year).toBe(Math.min(...vehicles.map((v) => v.year)));
    expect(sortVehicles(input, 'year-desc')[0].year).toBe(Math.max(...vehicles.map((v) => v.year)));
    expect(slugs(input)).toEqual(slugs(vehicles));
  });
});
