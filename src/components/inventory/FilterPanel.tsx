import { useId } from 'react';
import { activeBrands, collections, eras } from '../../lib/data';
import { drivetrainOptions, facetCounts, transmissionOptions, type FacetKey, type Filters } from '../../lib/inventory';

interface Option {
  value: string;
  label: string;
  hint?: string;
}

const groups: { key: FacetKey; legend: string; options: Option[] }[] = [
  {
    key: 'brand',
    legend: 'Maker',
    options: activeBrands.map((b) => ({ value: b.id, label: b.name })),
  },
  {
    key: 'collection',
    legend: 'Collection',
    options: collections.map((c) => ({ value: c.id, label: c.title, hint: c.category })),
  },
  { key: 'era', legend: 'Era', options: eras.map((e) => ({ value: e, label: e })) },
  { key: 'trans', legend: 'Transmission', options: transmissionOptions.map((t) => ({ value: t, label: t })) },
  {
    key: 'drive',
    legend: 'Drivetrain',
    options: drivetrainOptions.map((d) => ({ value: d.value, label: `${d.value}`, hint: d.label })),
  },
];

interface FilterPanelProps {
  filters: Filters;
  onToggle: (key: FacetKey, value: string) => void;
}

/** Faceted checkbox filters. Counts reflect every other active filter. */
export function FilterPanel({ filters, onToggle }: FilterPanelProps) {
  const uid = useId();
  return (
    <div className="divide-y divide-line border-y border-line">
      {groups.map((g) => {
        const counts = facetCounts(filters, g.key);
        const selected = filters[g.key] as string[];
        return (
          <fieldset key={g.key} className="py-4">
            <legend className="t-label float-left mb-2 w-full text-ink">{g.legend}</legend>
            <ul className="clear-both space-y-0.5">
              {g.options.map((o) => {
                const id = `${uid}-${g.key}-${o.value}`;
                const count = counts.get(o.value) ?? 0;
                const checked = selected.includes(o.value);
                const dim = count === 0 && !checked;
                return (
                  <li key={o.value}>
                    <label
                      htmlFor={id}
                      className={`group flex min-h-10 cursor-pointer items-center gap-3 py-1 text-[0.9375rem] ${dim ? 'text-meta' : ''}`}
                    >
                      <input
                        id={id}
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggle(g.key, o.value)}
                        className="checkbox"
                      />
                      <span className="flex min-w-0 flex-1 items-baseline gap-2 leading-tight">
                        <span className="truncate group-hover:underline group-hover:decoration-line-strong group-hover:underline-offset-4">
                          {o.label}
                        </span>
                        {o.hint && <span className="truncate text-xs text-meta">{o.hint}</span>}
                      </span>
                      <span className="t-num text-xs text-meta">
                        {count}
                        <span className="sr-only"> matching vehicles</span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}
