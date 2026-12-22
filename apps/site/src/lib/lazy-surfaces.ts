import { lazy } from 'react';

const loadDocs = () => import('../docs/docs-layout');
const loadPlayground = () => import('../sections/playground-page');

const RELOADED = 'halo-reloaded-for';

function reloadOnce(error: unknown): Promise<never> {
  const page = window.location.pathname;
  if (sessionStorage.getItem(RELOADED) === page) return Promise.reject(error);
  sessionStorage.setItem(RELOADED, page);
  window.location.reload();
  return new Promise(() => {});
}

export const DocsLayout = lazy(() => loadDocs().then((m) => ({ default: m.DocsLayout }), reloadOnce));
export const PlaygroundPage = lazy(() => loadPlayground().then((m) => ({ default: m.PlaygroundPage }), reloadOnce));

const ignore = () => undefined;

export function preloadSurface(href: string) {
  if (href.startsWith('/docs')) loadDocs().catch(ignore);
  else if (href.startsWith('/playground')) loadPlayground().catch(ignore);
}
