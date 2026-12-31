import { useSyncExternalStore, type AnchorHTMLAttributes } from 'react';

// Mode pratinjau dibuka di dalam bingkai yang alamatnya tidak boleh diubah, jadi riwayatnya disimpan di memori.
const memory = import.meta.env.MODE === 'pratinjau';
let current = memory ? '/' : location.pathname + location.search;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

if (!memory) addEventListener('popstate', () => { current = location.pathname + location.search; emit(); });

export function go(to: string, { replace = false, keepScroll = false } = {}) {
  if (to === current) return;
  current = to;
  if (!memory) history[replace ? 'replaceState' : 'pushState'](null, '', to);
  emit();
  if (!keepScroll) scrollTo(0, 0);
}
export function useUrl() {
  const url = useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => current);
  const [path, query = ''] = url.split('?');
  return { url, path: path!, query: new URLSearchParams(query) };
}
export function Link({ to, ...rest }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} href={memory ? '#' : to} onClick={(e) => {
    rest.onClick?.(e);
    if (e.defaultPrevented || (!memory && (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey))) return;
    e.preventDefault(); go(to);
  }} />;
}
