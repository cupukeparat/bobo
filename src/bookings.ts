// Tamu tidak punya akun. Tautan bukti pemesanan disimpan di perangkat ini supaya mudah dibuka lagi.
export type Saved = { token: string; code: string; hotel: string; arrival: string; departure: string };
const KEY = 'bobo.pesanan';
export function savedBookings(): Saved[] {
  try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x?.token === 'string' && typeof x?.code === 'string') : []; } catch { return []; }
}
export function saveBooking(b: Saved) {
  try { localStorage.setItem(KEY, JSON.stringify([b, ...savedBookings().filter((x) => x.token !== b.token)].slice(0, 30))); } catch { /* mode privat: tamu tetap punya tautannya */ }
}
