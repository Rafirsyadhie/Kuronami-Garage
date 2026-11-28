import { useId } from 'react';
import { activeBrands, collections, eras } from '../../lib/data';
import { drivetrainOptions, facetCounts, transmissionOptions, type FacetKey, type Filters } from '../../lib/inventory';

interface Option {
  value: string;
  label: string;
  hint?: string;
  jp?: string;
}

const groups: { key: FacetKey; legend: string; jp: string; options: Option[] }[] = [
  {
    key: 'brand',
    legend: 'Maker',
    jp: 'メーカー',
    options: activeBrands.map((b) => ({ value: b.id, label: b.name, jp: b.jp })),
  },
  {
    key: 'collection',
    legend: 'Collection',
    jp: 'コレクション',
    options: collections.map((c) => ({ value: c.id, label: c.title, hint: c.category })),
  },
  { key: 'era', legend: 'Era', jp: '年代', options: eras.map((e) => ({ value: e, label: e })) },
  { key: 'trans', legend: 'Transmission', jp: '変速機', options: transmissionOptions.map((t) => ({ value: t, label: t })) },
  {
    key: 'drive',
    legend: 'Drivetrain',
    jp: '駆動方式',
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
            <legend className="float-left mb-2 flex w-full items-baseline justify-between">
              <span className="t-label text-ink">{g.legend}</span>
              <span lang="ja" className="font-jp text-xs text-meta">
                {g.jp}
              </span>
            </legend>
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
                        {o.jp && (
                          <span lang="ja" className="font-jp text-xs text-meta">
                            {o.jp}
                          </span>
                        )}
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
