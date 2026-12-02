import { useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { useDocumentMeta } from '../lib/meta';
import { vehicles } from '../lib/data';
import {
  activeFilterCount,
  applyFilters,
  parseFilters,
  parseSort,
  parseView,
  sortOptions,
  sortVehicles,
  withParam,
  type FacetKey,
  type SortKey,
} from '../lib/inventory';
import { SectionHead } from '../components/ui/SectionHead';
import { FilterPanel } from '../components/inventory/FilterPanel';
import { ActiveFilters } from '../components/inventory/ActiveFilters';
import { EmptyState } from '../components/inventory/EmptyState';
import { VehicleCard } from '../components/vehicle/VehicleCard';
import { VehicleRow } from '../components/vehicle/VehicleRow';

export default function Inventory() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);
  const sort = parseSort(params);
  const view = parseView(params);
  const results = useMemo(() => sortVehicles(applyFilters(filters), sort), [filters, sort]);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const activeCount = activeFilterCount(filters);
  const facetCount = activeCount - (filters.q.trim() ? 1 : 0);

  useDocumentMeta({
    title: 'Inventory',
    description: `Browse ${vehicles.length} Japanese performance cars by maker, collection, era, transmission and drivetrain, with chassis codes and catalogue specifications.`,
  });

  const update = (next: URLSearchParams) => setParams(next, { replace: true, preventScrollReset: true });

  const toggle = (key: FacetKey, value: string) => {
    const current = filters[key] as string[];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update(withParam(params, key, next));
  };

  const reset = () => {
    const next = new URLSearchParams();
    if (sort !== 'archive') next.set('sort', sort);
    if (view !== 'grid') next.set('view', view);
    update(next);
  };

  return (
    <div className="shell pt-10 md:pt-14">
      <SectionHead
        as="h1"
        kicker="Inventory"
        title="The inventory"
        meta={`${vehicles.length} vehicles in the archive`}
      />
      <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">
        Every car in the Kuronami archive, with catalogue specifications. Search by name, maker or chassis code, narrow by
        collection or era, and add up to three cars to a side-by-side comparison. Listings are illustrative.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Link to="/timeline" viewTransition className="link-rule">
          See every car on the timeline <ArrowRight aria-hidden size={15} strokeWidth={1.75} />
        </Link>
        <Link to="/numbers" viewTransition className="link-rule">
          Compare them in charts <ArrowRight aria-hidden size={15} strokeWidth={1.75} />
        </Link>
      </p>

      {/* Toolbar */}
      <div className="mt-8 flex flex-col gap-3 border-y border-ink py-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <label htmlFor="inventory-search" className="sr-only">
            Search the inventory
          </label>
          <Search aria-hidden size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-meta" />
          <input
            id="inventory-search"
            type="search"
            value={filters.q}
            onChange={(e) => update(withParam(params, 'q', e.target.value))}
            placeholder="Search by name, maker, model or chassis code"
            autoComplete="off"
            spellCheck={false}
            className="field pl-11 pr-11 [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.q && (
            <button
              type="button"
              onClick={() => update(withParam(params, 'q', null))}
              className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-meta hover:text-ink"
              aria-label="Clear search"
            >
              <X aria-hidden size={16} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
          <button
            type="button"
            onClick={() => drawerRef.current?.showModal()}
            className="btn btn-ghost min-h-12 flex-1 md:flex-none lg:hidden"
            aria-haspopup="dialog"
          >
            <SlidersHorizontal aria-hidden size={16} />
            Filters{facetCount > 0 && <span className="t-num">({facetCount})</span>}
          </button>

          <label htmlFor="inventory-sort" className="t-label hidden text-meta xl:block">
            Sort
          </label>
          <select
            id="inventory-sort"
            value={sort}
            onChange={(e) => update(withParam(params, 'sort', e.target.value === 'archive' ? null : (e.target.value as SortKey)))}
            className="field select-field order-last min-h-12 w-full min-w-0 md:order-none md:w-[16.5rem] md:flex-none"
            aria-label="Sort vehicles"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          <div role="group" aria-label="Layout" className="flex border border-line-strong bg-white">
            {(
              [
                { mode: 'grid', icon: LayoutGrid, label: 'Grid view' },
                { mode: 'list', icon: List, label: 'List view' },
              ] as const
            ).map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                type="button"
                aria-pressed={view === mode}
                aria-label={label}
                title={label}
                onClick={() => update(withParam(params, 'view', mode === 'grid' ? null : mode))}
                className={`grid size-[2.875rem] place-items-center transition-colors duration-150 ${
                  view === mode ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'
                }`}
              >
                <Icon aria-hidden size={18} strokeWidth={1.7} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[15.5rem_1fr] xl:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pb-6 pr-1">
            <h2 className="t-label mb-3 flex items-center justify-between">
              Filter the archive
              {facetCount > 0 && (
                <button type="button" onClick={reset} className="link-rule text-[0.75rem]">
                  Reset
                </button>
              )}
            </h2>
            <FilterPanel filters={filters} onToggle={toggle} />
          </div>
        </aside>

        <section aria-labelledby="results-heading" className="min-w-0">
          <div className="mb-5 flex flex-col gap-4">
            <h2 id="results-heading" className="t-label t-num text-meta" aria-live="polite">
              Showing <span className="text-ink">{results.length}</span> of {vehicles.length} vehicles
            </h2>
            <ActiveFilters
              filters={filters}
              onRemove={toggle}
              onClearQuery={() => update(withParam(params, 'q', null))}
              onReset={reset}
            />
          </div>

          {results.length === 0 ? (
            <EmptyState onReset={reset} hasQuery={Boolean(filters.q.trim())} />
          ) : view === 'grid' ? (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((v, i) => (
                <li key={v.slug}>
                  <VehicleCard vehicle={v} priority={i === 0} sizes="(min-width: 1280px) 25vw, (min-width: 640px) 45vw, 92vw" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border-t border-ink">
              <div aria-hidden className="t-label hidden grid-cols-[8.5rem_minmax(0,1.7fr)_minmax(0,2.4fr)_auto] gap-x-6 border-b border-line bg-paper px-4 py-2 text-meta lg:grid">
                <span>Photo</span>
                <span>Vehicle</span>
                <span>Specification</span>
                <span className="text-right">Status</span>
              </div>
              <ul>
                {results.map((v) => (
                  <li key={v.slug}>
                    <VehicleRow vehicle={v} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Filter drawer for small screens */}
      <dialog
        ref={drawerRef}
        aria-label="Filters"
        className="m-0 ml-auto h-dvh max-h-none w-[min(26rem,100%)] max-w-none bg-paper p-0 text-ink backdrop:bg-ink/40 open:animate-[rise_280ms_var(--ease-out-strong)]"
        onClick={(e) => {
          if (e.target === e.currentTarget) drawerRef.current?.close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center justify-between border-b border-ink px-5">
            <h2 className="t-label">Filter the archive</h2>
            <button
              type="button"
              onClick={() => drawerRef.current?.close()}
              className="grid size-11 place-items-center"
              aria-label="Close filters"
            >
              <X aria-hidden size={22} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-2">
            <FilterPanel filters={filters} onToggle={toggle} />
          </div>
          <div className="flex gap-3 border-t border-line px-5 py-4">
            <button type="button" onClick={reset} className="btn btn-ghost flex-1" disabled={facetCount === 0 && !filters.q}>
              Reset
            </button>
            <button type="button" onClick={() => drawerRef.current?.close()} className="btn btn-primary flex-[2]">
              Show {results.length} {results.length === 1 ? 'vehicle' : 'vehicles'}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
