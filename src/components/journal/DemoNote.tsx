import { Link } from 'react-router';

/** Honest framing for the demo editorial content. */
export function DemoNote({ className = '' }: { className?: string }) {
  return (
    <aside aria-label="About the journal" className={`border border-line bg-white p-5 text-sm leading-relaxed text-ink-soft sm:p-6 ${className}`}>
      <p className="flex items-baseline gap-3">
        <span lang="ja" className="font-jp text-vermilion-deep">
          編集部より
        </span>
        <span className="t-label text-ink">A note from the editors</span>
      </p>
      <p className="mt-3 max-w-3xl">
        Journal stories are demo editorial written for this portfolio project. They summarise widely published history and
        are not original reporting or verified research; the “Kuronami Editorial Desk” byline is a label, not a person.
        Photographs come from Wikimedia Commons and are credited under each image and on the{' '}
        <Link to="/credits" viewTransition className="underline decoration-line-strong underline-offset-4 hover:text-vermilion-deep">
          photo credits
        </Link>{' '}
        page.
      </p>
    </aside>
  );
}
