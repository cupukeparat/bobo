import { useSyncExternalStore } from 'react';

// Tersimpan di peramban tamu saja; belum ada akun tamu.
const KEY = 'bobo.favorit', listeners = new Set<() => void>();
function load(): string[] { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } }
let list = load();
export function toggleFavorite(slug: string) {
  list = list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug];
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* mode privat: cukup di memori */ }
  listeners.forEach((f) => f());
}
export const useFavorites = () => useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => list);
