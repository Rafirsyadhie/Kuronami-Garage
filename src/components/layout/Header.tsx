import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { Menu, X, Columns3, Search } from 'lucide-react';
import { openPalette } from '../search/CommandPalette';
import { extraItems, navItems } from './nav';
import { Wordmark } from './Wordmark';
import { useCompare } from '../../lib/compare';
import { site } from '../../lib/data';

export function Header() {
  const { slugs } = useCompare();
  const { pathname } = useLocation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  // Close the menu whenever the route changes.
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  const issue = site.issue;

  return (
    <>
      {/* The issue strip and the header stick together as one block. */}
      <div className="sticky top-0 z-40">
        <aside aria-label="Issue" className="hidden border-b border-line bg-paper md:block">
          <div className="shell flex h-8 items-center justify-between t-label text-meta">
            <p className="t-num">
              Issue No. {issue.number} <span aria-hidden>—</span> {issue.month} {issue.year}
            </p>
            <p>{site.tagline}</p>
          </div>
        </aside>

        <header className="border-b border-ink bg-paper/95 backdrop-blur-[2px] supports-[backdrop-filter]:bg-paper/90">
          <div className="shell flex h-16 items-center justify-between gap-6">
            <Wordmark />

            <nav aria-label="Primary" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {navItems.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      viewTransition
                      className={({ isActive }) =>
                        `relative inline-flex h-16 items-center px-3 text-[0.8125rem] font-[620] uppercase tracking-[0.08em] [font-stretch:88%] transition-colors duration-150 after:absolute after:inset-x-3 after:bottom-[-1px] after:h-[3px] after:origin-left after:bg-vermilion after:transition-transform after:duration-300 after:ease-[var(--ease-out-strong)] ${
                          isActive ? 'text-ink after:scale-x-100' : 'text-ink-soft hover:text-ink after:scale-x-0'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={openPalette}
                aria-label="Search the site"
                aria-keyshortcuts="Control+K Meta+K"
                className="inline-flex min-h-11 items-center gap-2 px-2.5 text-[0.8125rem] font-[620] uppercase tracking-[0.08em] [font-stretch:88%] text-ink-soft transition-colors hover:text-ink"
              >
                <Search aria-hidden size={18} strokeWidth={1.6} />
                <kbd aria-hidden className="hidden border border-line-strong px-1.5 font-sans text-[0.625rem] leading-5 tracking-[0.06em] text-meta xl:block">
                  Ctrl K
                </kbd>
              </button>
              <Link
                to="/compare"
                viewTransition
                className="inline-flex min-h-11 items-center gap-2 px-2.5 text-[0.8125rem] font-[620] uppercase tracking-[0.08em] [font-stretch:88%] text-ink-soft transition-colors hover:text-ink"
                aria-label={`Compare vehicles, ${slugs.length} selected`}
              >
                <Columns3 aria-hidden size={18} strokeWidth={1.6} />
                <span className="hidden sm:inline">Compare</span>
                <span
                  className={`t-num grid min-w-5 place-items-center px-1 text-[0.6875rem] leading-5 ${
                    slugs.length ? 'bg-vermilion-deep text-white' : 'bg-paper-deep text-meta'
                  }`}
                >
                  {slugs.length}
                </span>
              </Link>
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center lg:hidden"
                aria-label="Open menu"
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => {
                  dialogRef.current?.showModal();
                  setOpen(true);
                }}
              >
                <Menu aria-hidden size={24} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </header>
      </div>

      <dialog
        id="mobile-menu"
        ref={dialogRef}
        aria-label="Site menu"
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink backdrop:bg-ink/40 lg:hidden open:animate-[rise_320ms_var(--ease-out-strong)]"
      >
        <div className="flex min-h-full flex-col">
          <div className="shell flex h-16 items-center justify-between border-b border-ink">
            <Wordmark compact />
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center"
              aria-label="Close menu"
              onClick={() => dialogRef.current?.close()}
              autoFocus
            >
              <X aria-hidden size={24} strokeWidth={1.6} />
            </button>
          </div>
          <nav aria-label="Primary" className="shell flex-1 py-6">
            <ul>
              {navItems.map((item, i) => (
                <li key={item.to} className="border-b border-line">
                  <NavLink
                    to={item.to}
                    end={item.end}
                    viewTransition
                    onClick={() => dialogRef.current?.close()}
                    className={({ isActive }) => `flex items-baseline gap-4 py-4 ${isActive ? 'text-vermilion-deep' : 'text-ink'}`}
                  >
                    <span className="t-label t-num text-meta">{String(i + 1).padStart(2, '0')}</span>
                    <span className="t-display text-[1.75rem]">{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {extraItems.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} viewTransition onClick={() => dialogRef.current?.close()} className="link-rule">
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="shell border-t border-line py-5 t-label text-meta">
            <p>{site.tagline}</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
