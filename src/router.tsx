import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react';

let current = location.pathname + location.search;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

addEventListener('popstate', () => { current = location.pathname + location.search; emit(); });

export function go(to: string, { replace = false, keepScroll = false } = {}) {
  if (to === current) return;
  current = to;
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  emit();
  if (!keepScroll) scrollTo(0, 0);
}
export function useUrl() {
  const url = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => current);
  const [path, query = ''] = url.split('?');
  return { url, path: path!, query: new URLSearchParams(query) };
}
export function Link({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} href={to} onClick={(e) => {
    rest.onClick?.(e);
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); go(to);
  }} />;
}
