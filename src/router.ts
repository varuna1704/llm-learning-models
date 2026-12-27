import { useSyncExternalStore } from 'react';
import { CURRICULUM } from './data/curriculum';
import { LAB_IDS } from './data/labs';

export type Route =
  | { page: 'home' }
  | { page: 'course' }
  | { page: 'labs'; lab?: string }
  | { page: 'models' }
  | { page: 'topic'; topic: string; diagram?: string; node?: string }
  | { page: 'notfound' };

export function parseRoute(pathname: string, search = ''): Route {
  let parts: string[];
  try {
    parts = pathname.split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { page: 'notfound' };
  }
  const [first, second, third, fourth] = parts;

  if (!first || (first === 'home' && !second)) return { page: 'home' };
  if (first === 'course' && !second) return { page: 'course' };
  if (first === 'models' && !second) return { page: 'models' };
  if (first === 'labs' && !third) {
    if (!second) return { page: 'labs' };
    if (LAB_IDS.includes(second)) return { page: 'labs', lab: second };
  }
  if (first === 'topic' && second && CURRICULUM.some(t => t.slug === second)) {
    if (!third || (third === 'node' && fourth && parts.length === 4)) {
      const diagram = new URLSearchParams(search).get('subDiagram') || undefined;
      return { page: 'topic', topic: second, diagram, node: fourth };
    }
  }
  return { page: 'notfound' };
}

export function toPath(route: Route): string {
  switch (route.page) {
    case 'home': return '/';
    case 'course': return '/course';
    case 'models': return '/models';
    case 'labs': return route.lab ? `/labs/${route.lab}` : '/labs';
    case 'topic': {
      const node = route.node ? `/node/${encodeURIComponent(route.node)}` : '';
      const query = route.diagram ? `?subDiagram=${encodeURIComponent(route.diagram)}` : '';
      return `/topic/${route.topic}${node}${query}`;
    }
    default: return '/404';
  }
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach(fn => fn());
/** After Back or Forward the browser restores the scroll position itself, so the page must not jump to the top. */
export const lastMove = { wasBack: false };
if (typeof window !== 'undefined') window.addEventListener('popstate', () => { lastMove.wasBack = true; notify(); });

/** Moves to a page and adds it to the browser history, so Back returns to the page before. */
export function navigate(route: Route) {
  const path = toPath(route);
  if (path !== window.location.pathname + window.location.search) {
    window.history.pushState(null, '', path);
    lastMove.wasBack = false;
    notify();
  }
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
};

let lastKey = '';
let lastRoute: Route = { page: 'home' };
const snapshot = (): Route => {
  const key = window.location.pathname + window.location.search;
  if (key !== lastKey) {
    lastKey = key;
    lastRoute = parseRoute(window.location.pathname, window.location.search);
  }
  return lastRoute;
};

export const useRoute = () => useSyncExternalStore(subscribe, snapshot);
