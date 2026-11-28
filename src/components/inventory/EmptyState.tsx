import { Link } from 'react-router';

export function EmptyState({ onReset, hasQuery }: { onReset: () => void; hasQuery: boolean }) {
  return (
    <div className="border border-dashed border-line-strong bg-white px-6 py-14 text-center sm:px-10">
      <p lang="ja" className="font-jp text-3xl text-vermilion-deep">
        該当なし
      </p>
      <p className="t-label mt-2 text-meta">No matches</p>
      <h2 className="t-display mx-auto mt-6 max-w-lg text-[1.75rem]">No vehicles match this selection.</h2>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">
        {hasQuery
          ? 'Try a shorter search, such as a maker or a chassis code like “FD3S”, or remove one of the filters above.'
          : 'The combination of filters above leaves nothing in the archive. Remove one of them, or start again.'}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={onReset} className="btn btn-primary">
          Reset filters
        </button>
        <Link to="/collections" viewTransition className="btn btn-ghost">
          Browse collections
        </Link>
      </div>
    </div>
  );
}
