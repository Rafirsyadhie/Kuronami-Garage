import { X } from 'lucide-react';
import { getBrand, getCollection } from '../../lib/data';
import { facetKeys, type FacetKey, type Filters } from '../../lib/inventory';
import type { BrandId, CollectionId } from '../../types';

const groupLabel: Record<FacetKey, string> = {
  brand: 'Maker',
  collection: 'Collection',
  era: 'Era',
  trans: 'Transmission',
  drive: 'Drivetrain',
};

const valueLabel = (key: FacetKey, value: string) => {
  if (key === 'brand') return getBrand(value as BrandId)?.name ?? value;
  if (key === 'collection') return getCollection(value as CollectionId)?.title ?? value;
  return value;
};

interface ActiveFiltersProps {
  filters: Filters;
  onRemove: (key: FacetKey, value: string) => void;
  onClearQuery: () => void;
  onReset: () => void;
}

export function ActiveFilters({ filters, onRemove, onClearQuery, onReset }: ActiveFiltersProps) {
  const chips = facetKeys.flatMap((k) => (filters[k] as string[]).map((v) => ({ k, v })));
  const q = filters.q.trim();
  if (!chips.length && !q) return null;

  const chipCls =
    'inline-flex min-h-9 items-center gap-2 border border-ink bg-white pl-3 pr-2 text-[0.8125rem] transition-colors hover:bg-ink hover:text-paper';
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters" role="group">
      {q && (
        <button type="button" className={chipCls} onClick={onClearQuery} aria-label={`Clear search “${q}”`}>
          <span className="t-label text-[0.6875rem] opacity-70">Search</span> “{q}”
          <X aria-hidden size={14} />
        </button>
      )}
      {chips.map(({ k, v }) => (
        <button
          key={`${k}-${v}`}
          type="button"
          className={chipCls}
          onClick={() => onRemove(k, v)}
          aria-label={`Remove filter ${groupLabel[k]}: ${valueLabel(k, v)}`}
        >
          <span className="t-label text-[0.6875rem] opacity-70">{groupLabel[k]}</span> {valueLabel(k, v)}
          <X aria-hidden size={14} />
        </button>
      ))}
      <button type="button" onClick={onReset} className="link-rule ml-1 min-h-9">
        Reset all
      </button>
    </div>
  );
}
