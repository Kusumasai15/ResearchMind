import type { ScreenRoute } from '../types/research';

const NON_RETURNABLE_ROUTES: ReadonlySet<ScreenRoute> = new Set(['landing', 'auth']);

export function pushRouteHistory(
  history: ScreenRoute[],
  fromRoute: ScreenRoute,
  toRoute: ScreenRoute,
  maxLength = 20
): ScreenRoute[] {
  if (fromRoute === toRoute || NON_RETURNABLE_ROUTES.has(fromRoute)) {
    return history;
  }
  const next = [...history, fromRoute];
  return next.length > maxLength ? next.slice(next.length - maxLength) : next;
}

export function popRouteHistory(
  history: ScreenRoute[],
  fallback: ScreenRoute = 'dashboard',
  hasBrowserHistory = false
): { target: ScreenRoute; nextHistory: ScreenRoute[]; useBrowserBack: boolean } {
  if (history.length > 0) {
    const target = history[history.length - 1];
    return {
      target,
      nextHistory: history.slice(0, -1),
      useBrowserBack: false,
    };
  }
  if (hasBrowserHistory) {
    return {
      target: fallback,
      nextHistory: [],
      useBrowserBack: true,
    };
  }
  return {
    target: fallback,
    nextHistory: [],
    useBrowserBack: false,
  };
}
