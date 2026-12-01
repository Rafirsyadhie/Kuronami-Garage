import type { BrandId, CollectionId, Drivetrain, TransmissionType, Vehicle } from '../types';
import { eraOf, getBrand, vehicles } from './data';

/*
  Pure inventory logic: URL <-> filter state, search, faceted filtering and
  sorting. Kept free of React so it can be reasoned about (and tested) alone.
*/

export type SortKey = 'archive' | 'year-desc' | 'year-asc' | 'name-asc' | 'name-desc' | 'power-desc' | 'power-asc';
export type ViewMode = 'grid' | 'list';

export interface Filters {
  q: string;
  brand: BrandId[];
  collection: CollectionId[];
  era: string[];
  trans: TransmissionType[];
  drive: Drivetrain[];
}

export type FacetKey = Exclude<keyof Filters, 'q'>;
export const facetKeys: FacetKey[] = ['brand', 'collection', 'era', 'trans', 'drive'];

export const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'archive', label: 'Catalogue order' },
  { value: 'year-desc', label: 'Model year: newest first' },
  { value: 'year-asc', label: 'Model year: oldest first' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'power-desc', label: 'Horsepower: highest first' },
  { value: 'power-asc', label: 'Horsepower: lowest first' },
];

export const transmissionOptions: TransmissionType[] = ['Manual', 'Automatic', 'Dual-clutch', 'Automated manual'];
export const drivetrainOptions: { value: Drivetrain; label: string }[] = [
  { value: 'RWD', label: 'Rear-wheel drive' },
  { value: 'FWD', label: 'Front-wheel drive' },
  { value: 'AWD', label: 'All-wheel drive' },
];

const list = (p: URLSearchParams, key: string) =>
  (p.get(key) ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export function parseFilters(p: URLSearchParams): Filters {
  return {
    q: p.get('q') ?? '',
    brand: list(p, 'brand') as BrandId[],
    collection: list(p, 'collection') as CollectionId[],
    era: list(p, 'era'),
    trans: list(p, 'trans') as TransmissionType[],
    drive: list(p, 'drive') as Drivetrain[],
  };
}

export function parseSort(p: URLSearchParams): SortKey {
  const s = p.get('sort') as SortKey | null;
  return s && sortOptions.some((o) => o.value === s) ? s : 'archive';
}

export const parseView = (p: URLSearchParams): ViewMode => (p.get('view') === 'list' ? 'list' : 'grid');

export const activeFilterCount = (f: Filters) => facetKeys.reduce((n, k) => n + f[k].length, 0) + (f.q.trim() ? 1 : 0);

/* ---------- Search ---------- */

export const normalise = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
const compact = (s: string) => normalise(s).replace(/[^a-z0-9぀-ヿ一-龯]/g, '');

const haystacks = new Map(
  vehicles.map((v) => {
    const brand = getBrand(v.brand);
    const text = [v.fullName, v.model, v.variant, brand.name, brand.jp, v.chassisCode, v.engine.code, v.generation, String(v.year)].join(' ');
    return [v.slug, { spaced: normalise(text), compact: compact(text) }];
  }),
);

export function matchesQuery(v: Vehicle, q: string) {
  const tokens = normalise(q).split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  const h = haystacks.get(v.slug)!;
  return tokens.every((t) => h.spaced.includes(t) || (compact(t) && h.compact.includes(compact(t))));
}

/* ---------- Filtering ---------- */

const facetValue: Record<FacetKey, (v: Vehicle) => string[]> = {
  brand: (v) => [v.brand],
  collection: (v) => v.collections,
  era: (v) => [eraOf(v.year)],
  trans: (v) => [v.transmission.type],
  drive: (v) => [v.drivetrain],
};

function passes(v: Vehicle, f: Filters, skip?: FacetKey) {
  if (!matchesQuery(v, f.q)) return false;
  return facetKeys.every((k) => {
    if (k === skip) return true;
    const selected = f[k] as string[];
    return selected.length === 0 || facetValue[k](v).some((val) => selected.includes(val));
  });
}

export const applyFilters = (f: Filters) => vehicles.filter((v) => passes(v, f));

/** Count per option for one facet, applying every other active filter. */
export function facetCounts(f: Filters, key: FacetKey) {
  const counts = new Map<string, number>();
  for (const v of vehicles) {
    if (!passes(v, f, key)) continue;
    for (const val of facetValue[key](v)) counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return counts;
}

/* ---------- Sorting ---------- */

const collator = new Intl.Collator('en', { sensitivity: 'base' });
const name = (v: Vehicle) => `${getBrand(v.brand).name} ${v.model} ${v.variant}`;

export function sortVehicles(list: Vehicle[], key: SortKey) {
  const out = [...list];
  const byArchive = (a: Vehicle, b: Vehicle) => a.archiveNo - b.archiveNo;
  switch (key) {
    case 'year-desc':
      return out.sort((a, b) => b.year - a.year || byArchive(a, b));
    case 'year-asc':
      return out.sort((a, b) => a.year - b.year || byArchive(a, b));
    case 'name-asc':
      return out.sort((a, b) => collator.compare(name(a), name(b)));
    case 'name-desc':
      return out.sort((a, b) => collator.compare(name(b), name(a)));
    case 'power-desc':
      return out.sort((a, b) => b.power.ps - a.power.ps || byArchive(a, b));
    case 'power-asc':
      return out.sort((a, b) => a.power.ps - b.power.ps || byArchive(a, b));
    default:
      return out.sort(byArchive);
  }
}

/** Write a filter change back into URL params, dropping empty keys. */
export function withParam(p: URLSearchParams, key: string, values: string[] | string | null) {
  const next = new URLSearchParams(p);
  const value = Array.isArray(values) ? values.join(',') : values;
  if (value) next.set(key, value);
  else next.delete(key);
  return next;
}
