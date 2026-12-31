// Sumber data situs. Saat ini seluruhnya CONTOH: PMS belum punya API publik untuk calon tamu.
// Saat API itu siap, ganti isi `search` dan `getHotel`; halaman hanya bergantung pada tipe di bawah.
import { weekday } from './format.ts';
import { fits, stayNights, type Stay } from './stay.ts';
import type { Look } from './scene.tsx';

export const DEMO = true;

export type Meal = 'room_only' | 'breakfast';
export type RoomType = { id: string; name: string; description: string; beds: string; size: number; maxAdults: number; maxChildren: number; rates: Rate[] };
export type Rate = { id: string; name: string; meal: Meal; price: number };
export type Hotel = {
  slug: string; name: string; city: string; area: string; category: Category; summary: string; description: string;
  facilities: Facility[]; checkIn: string; checkOut: string; look: Look; rooms: RoomType[];
};
export type Category = 'pantai' | 'gunung' | 'sawah' | 'kota' | 'warisan';
export type Facility = 'wifi' | 'kolam' | 'parkir' | 'sarapan' | 'ac' | 'restoran' | 'spa' | 'keluarga';
/** Harga sudah termasuk pajak dan layanan. `total` null bila tanggal belum dipilih. */
export type Offer = {
  room: RoomType; rate: Rate; days: { date: string; price: number }[]; total: number | null;
  problem: null | 'penuh' | 'kapasitas'; left: number | null;
};
export type Hit = { hotel: Hotel; best: Offer | null };

export const categoryText: Record<Category, string> = { pantai: 'Tepi pantai', gunung: 'Udara gunung', sawah: 'Dekat sawah', kota: 'Pusat kota', warisan: 'Rumah tradisional' };
export const facilityText: Record<Facility, string> = { wifi: 'Wi-Fi', kolam: 'Kolam renang', parkir: 'Parkir', sarapan: 'Sarapan', ac: 'AC', restoran: 'Restoran', spa: 'Spa', keluarga: 'Kamar keluarga' };
export const mealText: Record<Meal, string> = { room_only: 'Tanpa sarapan', breakfast: 'Termasuk sarapan' };

type Seed = [slug: string, name: string, city: string, area: string, category: Category, price: number, look: Look, facilities: string, summary: string, description: string];
const seeds: Seed[] = [
  ['teras-sawah', 'Vila Contoh Teras Sawah', 'Ubud', 'Tegallalang', 'sawah', 890_000, { sky: 'pagi', view: 'sawah', building: 'vila', wall: '#efe3cf', accent: '#c65f3b' }, 'wifi kolam parkir sarapan ac spa', 'Vila menghadap sawah bertingkat', 'Setiap kamar membuka ke teras yang menghadap sawah. Kolam renang ada di sisi lembah, dan sarapan bisa diantar ke teras.'],
  ['pasir-tenang', 'Hotel Contoh Pasir Tenang', 'Lombok', 'Senggigi', 'pantai', 740_000, { sky: 'siang', view: 'laut', building: 'losmen', wall: '#f4efe4', accent: '#1f7f8c' }, 'wifi kolam parkir sarapan ac restoran keluarga', 'Langsung ke pasir pantai', 'Bangunan dua lantai dengan balkon ke arah laut. Pantai bisa dicapai dari pintu belakang hotel tanpa menyeberang jalan.'],
  ['joglo-kidul', 'Joglo Contoh Kidul', 'Yogyakarta', 'Prawirotaman', 'warisan', 420_000, { sky: 'senja', view: 'gunung', building: 'joglo', wall: '#e9d8bd', accent: '#7c3f2a' }, 'wifi parkir sarapan ac restoran', 'Rumah joglo dengan pendopo', 'Rumah kayu dengan pendopo untuk duduk sore. Kamarnya sedikit, jadi suasananya tenang walau dekat rumah makan dan toko batik.'],
  ['kabut-pagi', 'Penginapan Contoh Kabut Pagi', 'Bandung', 'Lembang', 'gunung', 510_000, { sky: 'pagi', view: 'gunung', building: 'vila', wall: '#dfe5df', accent: '#3f6b57' }, 'wifi parkir sarapan restoran keluarga', 'Sejuk dengan halaman luas', 'Udara di sini sejuk sepanjang hari, jadi kamar tidak memakai AC. Halamannya cukup luas untuk anak bermain.'],
  ['lampu-kota', 'Hotel Contoh Lampu Kota', 'Jakarta', 'Menteng', 'kota', 680_000, { sky: 'malam', view: 'kota', building: 'hotel', wall: '#d9dde6', accent: '#34528f' }, 'wifi kolam parkir sarapan ac restoran', 'Dekat stasiun dan perkantoran', 'Cocok untuk perjalanan kerja: meja kerja di setiap kamar dan sarapan mulai pagi sekali.'],
  ['ombak-kecil', 'Vila Contoh Ombak Kecil', 'Lombok', 'Kuta Mandalika', 'pantai', 1_150_000, { sky: 'senja', view: 'laut', building: 'vila', wall: '#f3e6d6', accent: '#d9733f' }, 'wifi kolam parkir sarapan ac spa', 'Vila sunyi untuk melihat senja', 'Terasnya menghadap barat, sehingga matahari terbenam terlihat dari kolam. Dapur kecil tersedia di setiap vila.'],
  ['losmen-ijen', 'Losmen Contoh Ijen', 'Malang', 'Klojen', 'warisan', 360_000, { sky: 'siang', view: 'gunung', building: 'losmen', wall: '#f1ead9', accent: '#4f7a4a' }, 'wifi parkir sarapan ac', 'Losmen lama yang dirawat baik', 'Lantai tegel lama dan jendela tinggi masih dipertahankan. Teh hangat tersedia di ruang depan sepanjang hari.'],
  ['simpang-lima', 'Hotel Contoh Simpang', 'Semarang', 'Pusat kota', 'kota', 390_000, { sky: 'siang', view: 'kota', building: 'hotel', wall: '#ece7dd', accent: '#b8483c' }, 'wifi parkir sarapan ac restoran keluarga', 'Mudah ke mana saja', 'Hotel kota dengan kamar keluarga yang luas dan parkir di dalam gedung.'],
  ['lereng-bromo', 'Vila Contoh Lereng', 'Malang', 'Batu', 'gunung', 620_000, { sky: 'senja', view: 'gunung', building: 'vila', wall: '#e6dccd', accent: '#8a5a2b' }, 'wifi kolam parkir sarapan keluarga', 'Pemandangan gunung dari kamar', 'Jendela besar di setiap kamar menghadap deretan gunung. Malam hari cukup dingin, selimut tebal sudah disiapkan.'],
  ['pematang', 'Joglo Contoh Pematang', 'Yogyakarta', 'Kulon Progo', 'sawah', 480_000, { sky: 'siang', view: 'sawah', building: 'joglo', wall: '#eadfc6', accent: '#5f7a34' }, 'wifi kolam parkir sarapan ac', 'Joglo di tengah sawah', 'Jalan setapak menuju joglo melewati pematang sawah. Sepeda bisa dipinjam untuk berkeliling desa.'],
  ['braga-malam', 'Hotel Contoh Braga', 'Bandung', 'Braga', 'kota', 560_000, { sky: 'senja', view: 'kota', building: 'losmen', wall: '#eee2d6', accent: '#6d4b87' }, 'wifi sarapan ac restoran', 'Di jalan yang ramai kafe', 'Kafe dan toko buku tinggal jalan kaki. Kamar di sisi belakang lebih tenang.'],
  ['taman-ubud', 'Rumah Contoh Taman', 'Ubud', 'Penestanan', 'warisan', 530_000, { sky: 'pagi', view: 'sawah', building: 'losmen', wall: '#f0e4d2', accent: '#a5533a' }, 'wifi kolam parkir sarapan spa', 'Rumah keluarga dengan taman', 'Beberapa kamar mengelilingi taman dan kolam kecil. Pemilik rumah tinggal di bangunan depan.'],
];

const round = (n: number) => Math.round(n / 5000) * 5000;
const rates = (id: string, price: number): Rate[] => [
  { id: `${id}-kamar`, name: 'Kamar saja', meal: 'room_only', price },
  { id: `${id}-sarapan`, name: 'Dengan sarapan', meal: 'breakfast', price: price + 75_000 },
];
export const hotels: Hotel[] = seeds.map(([slug, name, city, area, category, price, look, facilities, summary, description]) => {
  const list = facilities.split(' ') as Facility[];
  const rooms: RoomType[] = [
    { id: `${slug}-standar`, name: 'Kamar Standar', description: 'Kamar ringkas dengan kamar mandi dalam.', beds: '1 kasur besar', size: 20, maxAdults: 2, maxChildren: 0, rates: rates(`${slug}-standar`, price) },
    { id: `${slug}-deluxe`, name: 'Kamar Deluxe', description: 'Lebih luas, dengan tempat duduk di dekat jendela.', beds: '1 kasur besar atau 2 kasur kecil', size: 28, maxAdults: 2, maxChildren: 1, rates: rates(`${slug}-deluxe`, round(price * 1.35)) },
  ];
  if (list.includes('keluarga')) rooms.push({ id: `${slug}-keluarga`, name: 'Kamar Keluarga', description: 'Dua area tidur untuk orang tua dan anak.', beds: '1 kasur besar dan 2 kasur kecil', size: 40, maxAdults: 4, maxChildren: 2, rates: rates(`${slug}-keluarga`, round(price * 1.9)) });
  return { slug, name, city, area, category, summary, description, facilities: list, checkIn: '14.00', checkOut: '12.00', look, rooms };
});
export const cities = [...new Set(hotels.map((h) => h.city))].sort();

// Harga akhir pekan dan sisa kamar dibuat dari rumus tetap supaya hasilnya sama setiap kali dibuka.
const dayPrice = (rate: Rate, date: string) => ([5, 6].includes(weekday(date)) ? round(rate.price * 1.2) : rate.price);
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const stock = (room: RoomType, date: string) => { const h = hash(room.id + date) % 29; return h < 3 ? h : 3 + (h % 4); };

export function offersFor(hotel: Hotel, stay: Stay): Offer[] {
  const dates = stayNights(stay);
  return hotel.rooms.flatMap((room) => {
    const left = dates.length ? Math.min(...dates.map((d) => stock(room, d))) : null;
    const problem = !fits(room, stay) ? 'kapasitas' : left !== null && left < stay.rooms ? 'penuh' : null;
    return room.rates.map((rate): Offer => {
      const days = dates.map((date) => ({ date, price: dayPrice(rate, date) * stay.rooms }));
      return { room, rate, days, total: days.length ? days.reduce((n, d) => n + d.price, 0) : null, problem, left };
    });
  });
}
const cost = (o: Offer) => o.total ?? o.rate.price;
export const cheapest = (offers: Offer[]) => offers.filter((o) => !o.problem).sort((a, b) => cost(a) - cost(b))[0] ?? null;

export async function search(stay: Stay): Promise<Hit[]> {
  return hotels.filter((h) => !stay.city || h.city === stay.city).map((hotel) => ({ hotel, best: cheapest(offersFor(hotel, stay)) }));
}
export async function getHotel(slug: string, stay: Stay): Promise<{ hotel: Hotel; offers: Offer[] } | null> {
  const hotel = hotels.find((h) => h.slug === slug);
  return hotel ? { hotel, offers: offersFor(hotel, stay) } : null;
}
