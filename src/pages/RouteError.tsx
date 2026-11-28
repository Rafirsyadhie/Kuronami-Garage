import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

/** Router error boundary: covers failed chunk loads and unexpected errors. */
export function RouteError() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;
  const chunkFailed = error instanceof Error && /dynamically imported module|Loading chunk|Importing a module script failed/i.test(error.message);

  return (
    <div className="grid min-h-dvh place-items-center bg-paper px-6 text-center text-ink">
      <div className="max-w-md">
        <p lang="ja" className="font-jp text-2xl text-vermilion-deep">
          エラー
        </p>
        <h1 className="t-display mt-4 text-3xl">{status === 404 ? 'Page not found' : 'Something went wrong'}</h1>
        <p className="mt-3 text-ink-soft">
          {chunkFailed
            ? 'Part of the site could not be loaded, usually because of a dropped connection or a new version being published. Reloading normally fixes it.'
            : 'The page hit an unexpected problem. Reload to try again, or go back to the cover.'}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Reload the page
          </button>
          <Link to="/" className="btn btn-ghost">
            Back to the cover
          </Link>
        </div>
      </div>
    </div>
  );
}
