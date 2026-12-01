import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import { CompareTray } from '../compare/CompareTray';
import { CommandPalette } from '../search/CommandPalette';
import { useCompare } from '../../lib/compare';

export function SiteLayout() {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const { vehicles, announcement } = useCompare();
  const mainRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  // Marks the app as interactive (hydrated or rendered); E2E tests wait for it.
  useEffect(() => {
    document.documentElement.dataset.ready = 'true';
  }, []);

  // Move focus to the new page's content on route changes so keyboard and
  // screen-reader users start at the top of what changed.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const trayVisible = vehicles.length > 0 && pathname !== '/compare';

  return (
    <div id="top" className={trayVisible ? 'pb-20' : ''}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-3 focus:text-paper"
      >
        Skip to content
      </a>

      <div
        aria-hidden
        className={`fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-vermilion transition-[transform,opacity] duration-500 ease-[var(--ease-out-strong)] ${
          navigation.state === 'loading' ? 'scale-x-75 opacity-100' : 'scale-x-0 opacity-0'
        }`}
      />

      <Header />
      <main id="main" ref={mainRef} tabIndex={-1} className="outline-none">
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
        <Outlet />
      </main>
      <Footer />

      {trayVisible && <CompareTray />}
      <CommandPalette />
      <ScrollRestoration />
    </div>
  );
}

export function PageLoading() {
  return (
    <div className="shell grid min-h-[60vh] place-items-center" role="status">
      <p className="t-label flex items-center gap-3 text-meta">
        <span className="inline-block size-2 animate-pulse bg-vermilion" aria-hidden />
        Loading page
      </p>
    </div>
  );
}
