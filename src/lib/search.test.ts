import { describe, expect, it } from 'vitest';
import { pages, search } from './search';

describe('quick search', () => {
  it('suggests pages and a few cars for an empty query', () => {
    const r = search('   ');
    expect(r.filter((x) => x.kind === 'page').length).toBeGreaterThan(0);
    expect(r.filter((x) => x.kind === 'car').length).toBeLessThanOrEqual(4);
  });

  it('puts the car first for a chassis code, then offers the decoder', () => {
    const r = search('E-JZA80');
    expect(r[0]).toMatchObject({ kind: 'car', to: '/inventory/toyota-supra-rz-jza80' });
    expect(r[1]).toMatchObject({ kind: 'code', badge: 'JZA80' });
  });

  it('groups results in a fixed order', () => {
    const order = ['car', 'code', 'story', 'collection', 'maker', 'page'];
    const kinds = search('subaru').map((x) => x.kind);
    const ranks = kinds.map((k) => order.indexOf(k));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    expect(kinds).toContain('maker');
  });

  it('finds stories and collections by their words', () => {
    expect(search('rotary').some((x) => x.kind === 'story' && x.to === '/journal/rotary-explained')).toBe(true);
    expect(search('golden').some((x) => x.kind === 'collection' && x.to === '/inventory?collection=golden-era')).toBe(true);
  });

  it('returns nothing for nonsense and every page links somewhere', () => {
    expect(search('zzzz')).toEqual([]);
    for (const p of pages) expect(p.to.startsWith('/')).toBe(true);
  });
});
