import { Link } from 'react-router';
import { useDocumentMeta } from '../lib/meta';

export default function NotFound() {
  useDocumentMeta({ title: 'Page not found', description: 'This page is not in the Kuronami archive.' });
  return (
    <div className="shell grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p lang="ja" className="font-jp text-3xl text-vermilion-deep">
          ページが見つかりません
        </p>
        <p className="t-code mt-6 text-[clamp(4rem,12vw,8rem)] text-ink">404</p>
        <h1 className="t-display mt-4 text-[clamp(1.75rem,3vw,2.5rem)]">This page is not in the archive.</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-soft">
          The address may be mistyped, or the entry may have moved. The inventory and the journal are good places to start
          again.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/inventory" viewTransition className="btn btn-primary">
            Browse the inventory
          </Link>
          <Link to="/" viewTransition className="btn btn-ghost">
            Back to the cover
          </Link>
        </div>
      </div>
    </div>
  );
}
