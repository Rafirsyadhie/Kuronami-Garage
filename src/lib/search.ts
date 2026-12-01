import { activeBrands, collections, displayName, getBrand, vehicles, vehiclesByBrand } from './data';
import { articles } from './journal';
import { decode } from './decoder';
import { matchesQuery, normalise } from './inventory';

/*
  Site-wide quick search for the command palette: cars, stories, collections,
  makers, pages and chassis codes. Pure functions, so they can be tested alone.
*/

export type ResultKind = 'car' | 'story' | 'collection' | 'maker' | 'page' | 'code';

export interface SearchResult {
  id: string;
  kind: ResultKind;
  title: string;
  detail: string;
  to: string;
  /** Short code shown on the right, e.g. a chassis code. */
  badge?: string;
}

export const pages: SearchResult[] = [
  { id: 'page-home', kind: 'page', title: 'Home', detail: 'The cover and this issue', to: '/' },
  { id: 'page-inventory', kind: 'page', title: 'Inventory', detail: `All ${vehicles.length} cars, with filters`, to: '/inventory' },
  { id: 'page-timeline', kind: 'page', title: 'Timeline', detail: 'Every car on one line, by maker and year', to: '/timeline' },
  { id: 'page-numbers', kind: 'page', title: 'The archive in numbers', detail: 'Power, torque and the 280 PS era', to: '/numbers' },
  { id: 'page-decoder', kind: 'page', title: 'Chassis code decoder', detail: 'What BNR32 or JZA80 means', to: '/decoder' },
  { id: 'page-compare', kind: 'page', title: 'Compare', detail: 'Up to three cars side by side', to: '/compare' },
  { id: 'page-collections', kind: 'page', title: 'Collections', detail: 'Five editorial collections', to: '/collections' },
  { id: 'page-brands', kind: 'page', title: 'Makers', detail: 'The maker directory', to: '/brands' },
  { id: 'page-journal', kind: 'page', title: 'Journal', detail: `${articles.length} stories`, to: '/journal' },
  { id: 'page-contact', kind: 'page', title: 'Contact', detail: 'Make an inquiry', to: '/contact' },
  { id: 'page-credits', kind: 'page', title: 'Photo credits', detail: 'Sources and licences', to: '/credits' },
];

const matchesText = (text: string, q: string) => {
  const hay = normalise(text);
  return normalise(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => hay.includes(tok));
};

const LIMITS: Record<ResultKind, number> = { code: 1, car: 6, story: 4, collection: 3, maker: 3, page: 5 };

/** Results grouped in display order. An empty query suggests pages and a few cars. */
export function search(query: string): SearchResult[] {
  const q = query.trim();
  const decoded = q ? decode(q) : null;
  const cars = vehicles
    // A typed chassis code (even with a prefix, like E-JZA80) also finds its car.
    .filter((v) => !q || matchesQuery(v, q) || decoded?.vehicle === v)
    .map<SearchResult>((v) => ({
      id: `car-${v.slug}`,
      kind: 'car',
      title: `${getBrand(v.brand).name} ${displayName(v)}`,
      detail: `${v.year} · ${v.engine.code} · ${v.power.ps} PS`,
      to: `/inventory/${v.slug}`,
      badge: v.chassisCode,
    }));
  if (!q) return [...pages.slice(0, 5), ...cars.slice(0, 4)];

  // Cars first, then the decoder offer for a recognised code.
  const results: SearchResult[] = [...cars.slice(0, LIMITS.car)];
  if (decoded?.entry && q.replace(/[\s-]/g, '').length >= 3)
    results.push({
      id: `code-${decoded.code}`,
      kind: 'code',
      title: `Decode ${decoded.prefix ? `${decoded.prefix}-` : ''}${decoded.code}`,
      detail: 'See what every letter and number means',
      to: `/decoder?code=${encodeURIComponent(q)}`,
      badge: decoded.code,
    });
  results.push(
    ...articles
      .filter((a) => matchesText(`${a.title} ${a.dek} ${a.category}`, q))
      .slice(0, LIMITS.story)
      .map<SearchResult>((a) => ({ id: `story-${a.slug}`, kind: 'story', title: a.title, detail: `${a.category} · ${a.dek}`, to: `/journal/${a.slug}` })),
  );
  results.push(
    ...collections
      .filter((c) => matchesText(`${c.title} ${c.category} ${c.jpReading} ${c.jpMeaning}`, q))
      .slice(0, LIMITS.collection)
      .map<SearchResult>((c) => ({ id: `collection-${c.id}`, kind: 'collection', title: c.title, detail: c.category, to: `/inventory?collection=${c.id}` })),
  );
  results.push(
    ...activeBrands
      .filter((b) => matchesText(b.name, q))
      .slice(0, LIMITS.maker)
      .map<SearchResult>((b) => ({
        id: `maker-${b.id}`,
        kind: 'maker',
        title: b.name,
        detail: `${vehiclesByBrand(b.id).length} cars in the inventory`,
        to: `/inventory?brand=${b.id}`,
      })),
  );
  results.push(...pages.filter((p) => matchesText(`${p.title} ${p.detail}`, q)).slice(0, LIMITS.page));
  return results;
}

export const kindLabel: Record<ResultKind, string> = {
  code: 'Decoder',
  car: 'Cars',
  story: 'Stories',
  collection: 'Collections',
  maker: 'Makers',
  page: 'Pages',
};
