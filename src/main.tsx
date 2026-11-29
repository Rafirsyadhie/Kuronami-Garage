import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, matchRoutes, type HydrationState, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './routes';
import { CompareProvider } from './lib/compare';
import './styles/index.css';

declare global {
  interface Window {
    __staticRouterHydrationData?: HydrationState;
  }
}

/** Load the lazy route modules for this URL up front, so hydration renders the real page, not a fallback. */
async function preloadMatchedRoutes() {
  const matches = matchRoutes(routes, window.location) ?? [];
  await Promise.all(
    matches
      .filter((m) => m.route.lazy)
      .map(async (m) => {
        const route = m.route as RouteObject & { lazy: () => Promise<Partial<RouteObject>> };
        Object.assign(route, await route.lazy(), { lazy: undefined });
      }),
  );
}

async function start() {
  const container = document.getElementById('root')!;

  // Pre-rendered pages are unfiltered. Hydrate them when that matches this
  // visit; a URL with a query string (filtered inventory, decoder) renders fresh.
  const hydrationData = window.__staticRouterHydrationData;
  const canHydrate = Boolean(hydrationData) && container.hasChildNodes() && !window.location.search;
  if (canHydrate) await preloadMatchedRoutes();

  const router = createBrowserRouter(routes, canHydrate ? { hydrationData } : undefined);
  const app = (
    <StrictMode>
      <CompareProvider>
        <RouterProvider router={router} />
      </CompareProvider>
    </StrictMode>
  );

  if (canHydrate) hydrateRoot(container, app);
  else {
    container.textContent = '';
    createRoot(container).render(app);
  }
}

start();
