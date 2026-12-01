import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { SiteLayout, PageLoading } from './components/layout/SiteLayout';
import { RouteError } from './pages/RouteError';

const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({ Component: (await load()).default });

/** Route table, shared by the browser router (main.tsx) and the pre-renderer (entry-server.tsx). */
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: SiteLayout,
    ErrorBoundary: RouteError,
    HydrateFallback: PageLoading,
    children: [
      { index: true, lazy: page(() => import('./pages/Home')) },
      { path: 'inventory', lazy: page(() => import('./pages/Inventory')) },
      { path: 'inventory/:slug', lazy: page(() => import('./pages/VehicleDetail')) },
      { path: 'collections', lazy: page(() => import('./pages/Collections')) },
      { path: 'brands', lazy: page(() => import('./pages/Brands')) },
      { path: 'journal', lazy: page(() => import('./pages/Journal')) },
      { path: 'journal/:slug', lazy: page(() => import('./pages/Article')) },
      { path: 'timeline', lazy: page(() => import('./pages/Timeline')) },
      { path: 'numbers', lazy: page(() => import('./pages/Numbers')) },
      { path: 'decoder', lazy: page(() => import('./pages/Decoder')) },
      { path: 'compare', lazy: page(() => import('./pages/Compare')) },
      { path: 'contact', lazy: page(() => import('./pages/Contact')) },
      { path: 'credits', lazy: page(() => import('./pages/Credits')) },
      { path: '*', lazy: page(() => import('./pages/NotFound')) },
    ],
  },
];
