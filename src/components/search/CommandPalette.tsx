import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { ArrowRight, BookOpen, Car, CornerDownLeft, FileText, Factory, Layers, Search, Binary } from 'lucide-react';
import { kindLabel, search, type ResultKind, type SearchResult } from '../../lib/search';

const OPEN_EVENT = 'kuronami:open-palette';
/** Opens the palette from anywhere (the header button uses it). */
export const openPalette = () => window.dispatchEvent(new Event(OPEN_EVENT));

const icons: Record<ResultKind, typeof Car> = { code: Binary, car: Car, story: BookOpen, collection: Layers, maker: Factory, page: FileText };

/**
 * Quick search across cars, stories, collections, makers, pages and chassis
 * codes. Opens with Ctrl+K / Cmd+K or the header button. Follows the ARIA
 * combobox pattern: focus stays in the input, arrows move the active option,
 * Enter opens it, Escape closes the dialog.
 */
export function CommandPalette() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const uid = useId();
  const results = useMemo(() => search(query), [query]);

  const open = () => {
    setQuery('');
    setActive(0);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    requestAnimationFrame(() => inputRef.current?.focus());
  };
  const close = () => dialogRef.current?.close();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (dialogRef.current?.open) close();
        else open();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, []);

  useEffect(close, [pathname]);
  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (r: SearchResult | undefined) => {
    if (!r) return;
    close();
    navigate(r.to, { viewTransition: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Home' && e.ctrlKey) {
      setActive(0);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  };

  const optionId = (i: number) => `${uid}-opt-${i}`;
  const listId = `${uid}-list`;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Search the site"
      className="mx-auto mt-[12vh] w-[min(40rem,calc(100%-2rem))] max-w-none border border-ink bg-paper p-0 text-ink backdrop:bg-ink/45 open:animate-[rise_220ms_var(--ease-out-strong)]"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="flex items-center gap-3 border-b border-ink px-4">
        <Search aria-hidden size={18} className="shrink-0 text-meta" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results.length ? optionId(active) : undefined}
          aria-autocomplete="list"
          aria-label="Search cars, stories, makers and chassis codes"
          placeholder="Search cars, stories, makers or a chassis code"
          autoComplete="off"
          spellCheck={false}
          className="h-14 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-meta"
        />
        <kbd className="t-label hidden border border-line-strong px-1.5 py-0.5 text-[0.625rem] text-meta sm:block">Esc</kbd>
      </div>

      <ul ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-[min(26rem,60vh)] overflow-y-auto py-2">
        {results.map((r, i) => {
          const Icon = icons[r.kind];
          const heading = i === 0 || results[i - 1].kind !== r.kind;
          return (
            <li key={r.id} role="presentation">
              {heading && (
                <p role="presentation" className="t-label px-4 pb-1 pt-3 text-meta first:pt-1">
                  {query.trim() ? kindLabel[r.kind] : r.kind === 'page' ? 'Go to' : 'On the floor'}
                </p>
              )}
              <div
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                data-index={i}
                onMouseMove={() => setActive(i)}
                onClick={() => go(r)}
                className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 ${i === active ? 'bg-ink text-paper' : ''}`}
              >
                <Icon aria-hidden size={16} strokeWidth={1.7} className={`shrink-0 ${i === active ? 'text-paper/70' : 'text-meta'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-[620] leading-snug">{r.title}</span>
                  <span className={`block truncate text-sm ${i === active ? 'text-paper/70' : 'text-meta'}`}>{r.detail}</span>
                </span>
                {r.badge && <span className={`t-code shrink-0 text-sm ${i === active ? 'text-paper' : 'text-vermilion-deep'}`}>{r.badge}</span>}
                {i === active && <CornerDownLeft aria-hidden size={15} className="shrink-0 text-paper/70" />}
              </div>
            </li>
          );
        })}
      </ul>

      {results.length === 0 && (
        <div className="px-4 pb-8 pt-4 text-center">
          <p className="text-ink-soft">Nothing matches “{query.trim()}”.</p>
          <button type="button" onClick={() => go({ id: 'inv', kind: 'page', title: '', detail: '', to: `/inventory?q=${encodeURIComponent(query.trim())}` })} className="link-rule mt-3">
            Search the full inventory <ArrowRight aria-hidden size={15} />
          </button>
        </div>
      )}

      <p className="t-label hidden flex-wrap gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 text-[0.625rem] text-meta sm:flex" aria-hidden>
        <span>↑ ↓ to move</span>
        <span>Enter to open</span>
        <span>Ctrl K or ⌘ K to toggle</span>
      </p>
      <p aria-live="polite" className="sr-only">
        {query.trim() ? `${results.length} results` : ''}
      </p>
    </dialog>
  );
}
