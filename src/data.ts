// Semua data berasal dari API publik PMS (/v1/public). Uang berupa bilangan bulat rupiah, sudah termasuk pajak dan layanan.
import { demo } from './mode.ts';
import { stayParams, type Stay } from './stay.ts';

export type Category = 'pantai' | 'gunung' | 'sawah' | 'kota' | 'warisan';
export type Facility = 'wifi' | 'kolam' | 'parkir' | 'sarapan' | 'ac' | 'restoran' | 'spa' | 'keluarga';
export type Meal = 'room_only' | 'breakfast' | 'half_board' | 'full_board' | 'all_inclusive';
export type Problem = 'capacity' | 'sold_out' | 'min_stay' | 'closed';
export type Offer = {
  ratePlanId: string; name: string; mealPlan: Meal; roomTypeId: string;
  /** Harga untuk semua kamar yang dipilih; tanpa tanggal berupa harga dasar. */
  nightly: number; total: number | null; nights: { date: string; total: number }[];
  left: number | null; minStay: number | null; problem: Problem | null;
};
/** Kelompok fasilitas dengan nama dari PMS. `key` null = isian bebas hotel. */
export type FacilityGroup = { title: string; items: { key: string | null; label: string }[] };
/** `facilities` berisi semua kunci milik hotel dan kamarnya; hanya sebagian punya saringan (`facilityText`). */
type Card = { slug: string; name: string; city: string; area: string | null; category: Category; summary: string; facilities: string[] };
export type Hit = Card & { photos: string[]; best: Offer | null };
export type RoomType = { id: string; name: string; description: string | null; beds: string | null; sizeM2: number | null; maxAdults: number; maxChildren: number; facilityGroups: FacilityGroup[] };
export type Hotel = Card & {
  facilityGroups: FacilityGroup[]; description: string; houseRules: string | null; freeCancelDays: number | null; today: string; address: string; phone: string; checkIn: string; checkOut: string;
  photos: { url: string; roomTypeId: string | null }[]; rooms: RoomType[]; offers: Offer[]; best: Offer | null;
};
export type Booking = {
  code: string; status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show'; createdAt: string; payment: 'hotel'; total: number;
  freeCancelUntil: string | null; canCancel: boolean; arrival: string; departure: string; roomTypeName: string; ratePlanName: string; rooms: number; adults: number; children: number; guestName: string;
  hotel: { name: string; slug: string | null; address: string | null; city: string | null; phone: string | null; checkIn: string; checkOut: string };
};

export const categoryText: Record<Category, string> = { pantai: 'Tepi pantai', gunung: 'Udara gunung', sawah: 'Dekat sawah', kota: 'Pusat kota', warisan: 'Rumah tradisional' };
export const facilityText: Record<Facility, string> = { wifi: 'Wi-Fi', kolam: 'Kolam renang', parkir: 'Parkir', sarapan: 'Sarapan', ac: 'AC', restoran: 'Restoran', spa: 'Spa', keluarga: 'Kamar keluarga' };
export const mealText: Record<Meal, string> = { room_only: 'Tanpa sarapan', breakfast: 'Termasuk sarapan', half_board: 'Sarapan dan 1 kali makan', full_board: 'Tiga kali makan', all_inclusive: 'Semua termasuk' };

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) { super(message); this.code = code; }
}
async function call<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/v1/public${path}`, body === undefined ? undefined : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    .catch(() => { throw new ApiError('offline', 'Tidak bisa terhubung. Periksa internet, lalu coba lagi.'); });
  const data = await res.json().catch(() => null);
  if (res.ok && data) return data;
  throw new ApiError(data?.error?.code ?? 'server_error', data?.error?.message ?? 'Server sedang bermasalah. Coba lagi sebentar.');
}
/** Data yang tidak ada menjadi null; kegagalan lain tetap dilempar. */
const orNull = <T>(p: Promise<T>) => p.catch((e) => { if (e instanceof ApiError && e.code === 'not_found') return null; throw e; });

type Found = { cities: string[]; hotels: Hit[] };
export const search = (stay: Stay): Promise<Found> => demo ? demo().then((d) => d.search(stay)) : call<Found>(`/hotels?${stayParams(stay, true)}`);
export const getHotel = (slug: string, stay: Stay): Promise<Hotel | null> => demo ? demo().then((d) => d.getHotel(slug, stay)) : orNull(call<Hotel>(`/hotels/${encodeURIComponent(slug)}?${stayParams(stay, false)}`));
export const book = (slug: string, body: object) => call<Booking>(`/hotels/${encodeURIComponent(slug)}/bookings`, body);
export const getBooking = (token: string): Promise<Booking | null> => demo ? Promise.resolve(null) : orNull(call<Booking>('/bookings/view', { token }));
export const cancelBooking = (token: string) => call<Booking>('/bookings/cancel', { token });
export const newToken = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
