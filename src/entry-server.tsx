import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, StaticRouterProvider, type HydrationState } from 'react-router';
import { routes } from './routes';
import { CompareProvider } from './lib/compare';
import { takeServerHead, type HeadData } from './lib/meta';
import { vehicles } from './lib/data';
import { articles } from './lib/journal';

/** Every path that gets its own HTML file at build time (English). */
export const prerenderPaths = [
  '/',
  '/inventory',
  '/collections',
  '/brands',
  '/journal',
  '/compare',
  '/contact',
  '/credits',
  '/decoder',
  '/timeline',
  '/numbers',
  ...vehicles.map((v) => `/inventory/${v.slug}`),
  ...articles.map((a) => `/journal/${a.slug}`),
];

/** Image ids used as Open Graph cards: each vehicle's lead photo and each story's cover. */
export const ogImages = [...new Set([...vehicles.map((v) => v.image), ...articles.map((a) => a.cover)])];

const handler = createStaticHandler(routes);

/**
 * Renders one path to HTML, with the head data its page registered and the
 * router state the browser needs to hydrate (written outside #root by the
 * pre-renderer, so the hydrated markup matches exactly).
 */
export async function render(path: string): Promise<{ html: string; head: HeadData | null; hydrationData: HydrationState }> {
  const context = await handler.query(new Request(`http://prerender${path}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect while pre-rendering ${path}`);
  const router = createStaticRouter(handler.dataRoutes, context);
  const html = renderToString(
    <StrictMode>
      <CompareProvider>
        <StaticRouterProvider router={router} context={context} hydrate={false} />
      </CompareProvider>
    </StrictMode>,
  );
  return {
    html,
    head: takeServerHead(),
    hydrationData: { loaderData: context.loaderData, actionData: context.actionData, errors: context.errors },
  };
}
