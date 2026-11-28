import { Link } from 'react-router';
import { X } from 'lucide-react';
import { COMPARE_LIMIT, useCompare } from '../../lib/compare';
import { displayName } from '../../lib/data';
import { Photo } from '../ui/Photo';

/** Floating comparison bar, shown once at least one vehicle is selected. */
export function CompareTray() {
  const { vehicles, remove, clear } = useCompare();
  if (vehicles.length === 0) return null;
  const empty = COMPARE_LIMIT - vehicles.length;

  return (
    <aside
      aria-label="Vehicle comparison"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink bg-white/97 shadow-[0_-8px_24px_-12px_rgb(37_37_37/0.25)] anim-rise"
      style={{ ['--d' as string]: '0ms' }}
    >
      <div className="shell flex items-center gap-3 py-2.5 md:gap-5 md:py-3">
        <p className="t-label t-num hidden shrink-0 text-meta md:block">
          Compare
          <span className="mt-0.5 block text-ink">
            {vehicles.length} of {COMPARE_LIMIT}
          </span>
        </p>

        <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto md:gap-3">
          {vehicles.map((v) => (
            <li key={v.slug} className="flex min-w-[10.5rem] max-w-[15rem] flex-1 items-center gap-2 border border-line bg-paper/60 pr-1">
              <span className="block h-11 w-14 shrink-0 overflow-hidden">
                <Photo id={v.image} sizes="64px" alt="" className="size-full" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-[0.8125rem] font-[620]">{displayName(v)}</span>
                <span className="t-code block text-[0.75rem] text-vermilion-deep">{v.chassisCode}</span>
              </span>
              <button
                type="button"
                onClick={() => remove(v.slug)}
                className="grid size-9 shrink-0 place-items-center text-meta transition-colors hover:text-ink"
                aria-label={`Remove ${v.fullName} from comparison`}
              >
                <X aria-hidden size={16} />
              </button>
            </li>
          ))}
          {Array.from({ length: empty }, (_, i) => (
            <li
              key={`empty-${i}`}
              className="hidden min-w-[10.5rem] max-w-[15rem] flex-1 items-center border border-dashed border-line-strong px-3 t-label text-meta lg:flex"
            >
              Empty slot
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-1 md:gap-2">
          <button type="button" onClick={clear} className="hidden min-h-11 px-3 t-label text-meta hover:text-ink sm:block">
            Clear
          </button>
          <Link to="/compare" viewTransition className="btn btn-primary min-h-11 px-4">
            Compare<span className="t-num md:hidden"> ({vehicles.length})</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
