import { addDays, isDate, nights, today } from './format.ts';

export const MAX_NIGHTS = 30, MAX_ADULTS = 16, MAX_CHILDREN = 8, MAX_ROOMS = 8;

/** Permintaan menginap. Tanggal kosong berarti belum dipilih. */
export type Stay = { city: string; from: string; to: string; adults: number; children: number; rooms: number };
export const emptyStay: Stay = { city: '', from: '', to: '', adults: 2, children: 0, rooms: 1 };

const int = (v: string | null, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return v !== null && Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

/** Alamat bisa diketik sendiri atau sudah basi, jadi tanggal yang tidak sah diabaikan. */
export function readStay(q: URLSearchParams, now = today()): Stay {
  let from = q.get('datang') ?? '', to = q.get('pulang') ?? '';
  if (!isDate(from) || !isDate(to) || from < now || to <= from || nights(from, to) > MAX_NIGHTS) from = to = '';
  const adults = int(q.get('dewasa'), 1, MAX_ADULTS, 2);
  return {
    city: q.get('kota') ?? '', from, to, adults, children: int(q.get('anak'), 0, MAX_CHILDREN, 0),
    rooms: Math.min(int(q.get('kamar'), 1, MAX_ROOMS, 1), adults),
  };
}

export function stayQuery(s: Stay, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams();
  if (s.city) q.set('kota', s.city);
  if (s.from && s.to) { q.set('datang', s.from); q.set('pulang', s.to); }
  if (s.adults !== 2) q.set('dewasa', String(s.adults));
  if (s.children) q.set('anak', String(s.children));
  if (s.rooms !== 1) q.set('kamar', String(s.rooms));
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  const text = q.toString();
  return text && `?${text}`;
}

export const stayNights = (s: Stay) => (s.from && s.to ? Array.from({ length: nights(s.from, s.to) }, (_, i) => addDays(s.from, i)) : []);
export const guestText = (s: Stay) => [`${s.adults} dewasa`, s.children && `${s.children} anak`, `${s.rooms} kamar`].filter(Boolean).join(', ');

/** Anak boleh memakai jatah dewasa yang tersisa, tidak sebaliknya. */
export function fits(room: { maxAdults: number; maxChildren: number }, s: Stay): boolean {
  const spare = room.maxAdults * s.rooms - s.adults;
  return spare >= 0 && s.children <= room.maxChildren * s.rooms + spare;
}
