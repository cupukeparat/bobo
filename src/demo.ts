// Hotel CONTOH untuk `npm run build:contoh`, dipakai selama belum ada hotel yang berjualan. Tidak ikut pada build biasa.
// Bentuk datanya sama dengan API PMS, jadi halaman tidak perlu tahu bedanya.
import type { Category, Facility, Hit, Hotel, Meal, Offer, Problem, RoomType } from './data.ts';
import { facilityText } from './data.ts';
import credits from './contoh/kredit.json';
import { addDays, nights as countNights, today, weekday } from './format.ts';
import type { Stay } from './stay.ts';

const files = import.meta.glob<string>('./contoh/*.webp', { eager: true, query: '?url', import: 'default' });
const photo = (name: string) => files[`./contoh/${name}.webp`]!;
export const demoCredits = Object.entries(credits).map(([name, c]) => ({ ...c, image: photo(name) }));

type Seed = [slug: string, name: string, city: string, area: string, category: Category, price: number, facilities: string, summary: string, description: string, photos: string];
const seeds: Seed[] = [
  ['teras-sawah', 'Vila Contoh Teras Sawah', 'Ubud', 'Tegallalang', 'sawah', 890_000, 'wifi kolam parkir sarapan ac spa', 'Vila menghadap sawah bertingkat', 'Setiap kamar membuka ke teras yang menghadap sawah. Kolam renang ada di sisi lembah, dan sarapan bisa diantar ke teras.', 'taman k1 k2'],
  ['pasir-tenang', 'Hotel Contoh Pasir Tenang', 'Lombok', 'Senggigi', 'pantai', 740_000, 'wifi kolam parkir sarapan ac restoran keluarga', 'Langsung ke pasir pantai', 'Bangunan dua lantai dengan balkon ke arah laut. Pantai bisa dicapai dari pintu belakang hotel tanpa menyeberang jalan.', 'pantai k3 k5 k11'],
  ['joglo-kidul', 'Joglo Contoh Kidul', 'Yogyakarta', 'Prawirotaman', 'warisan', 420_000, 'wifi parkir sarapan ac restoran', 'Rumah joglo dengan pendopo', 'Rumah kayu dengan pendopo untuk duduk sore. Kamarnya sedikit, jadi suasananya tenang walau dekat rumah makan dan toko batik.', 'atap k9 k4'],
  ['kabut-pagi', 'Penginapan Contoh Kabut Pagi', 'Bandung', 'Lembang', 'gunung', 510_000, 'wifi parkir sarapan restoran keluarga', 'Sejuk dengan halaman luas', 'Udara di sini sejuk sepanjang hari, jadi kamar tidak memakai AC. Halamannya cukup luas untuk anak bermain.', 'bukit k8 k4 k11'],
  ['lampu-kota', 'Hotel Contoh Lampu Kota', 'Jakarta', 'Menteng', 'kota', 680_000, 'wifi kolam parkir sarapan ac restoran', 'Dekat stasiun dan perkantoran', 'Cocok untuk perjalanan kerja: meja kerja di setiap kamar dan sarapan mulai pagi sekali.', 'kota k7 k2'],
  ['ombak-kecil', 'Vila Contoh Ombak Kecil', 'Lombok', 'Kuta Mandalika', 'pantai', 1_150_000, 'wifi kolam parkir sarapan ac spa', 'Vila sunyi untuk melihat senja', 'Terasnya menghadap barat, sehingga matahari terbenam terlihat dari kolam. Dapur kecil tersedia di setiap vila.', 'senja k2 k1'],
  ['losmen-ijen', 'Losmen Contoh Ijen', 'Malang', 'Klojen', 'warisan', 360_000, 'wifi parkir sarapan ac', 'Losmen lama yang dirawat baik', 'Lantai tegel lama dan jendela tinggi masih dipertahankan. Teh hangat tersedia di ruang depan sepanjang hari.', 'pondok k9 k3'],
  ['simpang-lima', 'Hotel Contoh Simpang', 'Semarang', 'Pusat kota', 'kota', 390_000, 'wifi parkir sarapan ac restoran keluarga', 'Mudah ke mana saja', 'Hotel kota dengan kamar keluarga yang luas dan parkir di dalam gedung.', 'lobi k2 k10 k5'],
  ['lereng-bromo', 'Vila Contoh Lereng', 'Malang', 'Batu', 'gunung', 620_000, 'wifi kolam parkir sarapan keluarga', 'Pemandangan gunung dari kamar', 'Jendela besar di setiap kamar menghadap deretan gunung. Malam hari cukup dingin, selimut tebal sudah disiapkan.', 'lereng k4 k8 k11'],
  ['pematang', 'Joglo Contoh Pematang', 'Yogyakarta', 'Kulon Progo', 'sawah', 480_000, 'wifi kolam parkir sarapan ac', 'Joglo di tengah sawah', 'Jalan setapak menuju joglo melewati pematang sawah. Sepeda bisa dipinjam untuk berkeliling desa.', 'sawah k3 k9'],
  ['braga-malam', 'Hotel Contoh Braga', 'Bandung', 'Braga', 'kota', 560_000, 'wifi sarapan ac restoran', 'Di jalan yang ramai kafe', 'Kafe dan toko buku tinggal jalan kaki. Kamar di sisi belakang lebih tenang.', 'ruang k7 k2'],
  ['taman-ubud', 'Rumah Contoh Taman', 'Ubud', 'Penestanan', 'warisan', 530_000, 'wifi kolam parkir sarapan spa', 'Rumah keluarga dengan taman', 'Beberapa kamar mengelilingi taman dan kolam kecil. Pemilik rumah tinggal di bangunan depan.', 'rumah k6 k3'],
];
type Rate = { id: string; name: string; meal: Meal; price: number; room: RoomType };
type Demo = Omit<Hotel, 'offers' | 'best' | 'today'> & { rates: Rate[] };

const round = (n: number) => Math.round(n / 5000) * 5000;
const group = (title: string, ...labels: string[]) => ({ title, items: labels.map((label) => ({ key: null, label })) });
const roomHas = (large: boolean) => [
  group('Kenyamanan', 'Jendela', 'Lemari pakaian', 'Kamar bebas rokok', ...(large ? ['Balkon atau teras', 'Sofa atau ruang duduk'] : [])),
  group('Kamar mandi', 'Kamar mandi dalam', 'Air panas', 'Shower', 'Handuk', 'Perlengkapan mandi'), group('Hiburan dan kerja', 'Wi-Fi di kamar', 'TV', 'Meja kerja'), group('Makan dan minum', 'Air minum gratis', 'Teko listrik'),
];
const hotels: Demo[] = seeds.map(([slug, name, city, area, category, price, facilities, summary, description, shots]) => {
  const list = facilities.split(' ') as Facility[], [outside, ...inside] = shots.split(' ') as [string, ...string[]];
  const rooms: [RoomType, number][] = [
    [{ id: `${slug}-standar`, name: 'Kamar Standar', description: 'Kamar ringkas dengan kamar mandi dalam.', beds: '1 kasur besar', sizeM2: 20, maxAdults: 2, maxChildren: 0, facilityGroups: roomHas(false) }, price],
    [{ id: `${slug}-deluxe`, name: 'Kamar Deluxe', description: 'Lebih luas, dengan tempat duduk di dekat jendela.', beds: '1 kasur besar atau 2 kasur kecil', sizeM2: 28, maxAdults: 2, maxChildren: 1, facilityGroups: roomHas(true) }, round(price * 1.35)],
  ];
  if (list.includes('keluarga')) rooms.push([{ id: `${slug}-keluarga`, name: 'Kamar Keluarga', description: 'Dua area tidur untuk orang tua dan anak.', beds: '1 kasur besar dan 2 kasur kecil', sizeM2: 40, maxAdults: 4, maxChildren: 2, facilityGroups: roomHas(true) }, round(price * 1.9)]);
  const extra = [list.includes('kolam') && (category === 'pantai' ? 'palem' : 'kolam'), list.includes('restoran') && 'makan'].filter((x): x is string => Boolean(x));
  return {
    slug, name, city, area, category, summary, description, facilities: list, facilityGroups: [group('Umum', ...list.filter((f) => f !== 'ac').map((f) => facilityText[f])), group('Layanan', 'Resepsionis 24 jam', 'Penitipan koper', 'Laundry')], houseRules: null, freeCancelDays: 1, address: `${area} (alamat contoh)`, phone: '', checkIn: '14:00', checkOut: '12:00',
    rooms: rooms.map(([r]) => r),
    photos: [{ url: photo(outside), roomTypeId: null }, ...extra.map((x) => ({ url: photo(x), roomTypeId: null })), ...inside.slice(0, rooms.length).map((x, i) => ({ url: photo(x), roomTypeId: rooms[i]![0].id }))],
    rates: rooms.flatMap(([room, base]): Rate[] => [{ id: `${room.id}-kamar`, name: 'Kamar saja', meal: 'room_only', price: base, room }, { id: `${room.id}-sarapan`, name: 'Dengan sarapan', meal: 'breakfast', price: base + 75_000, room }]),
  };
});

// Harga akhir pekan dan sisa kamar dibuat dari rumus tetap supaya hasilnya sama setiap kali dibuka.
const stayNights = (s: Stay) => (s.from && s.to ? Array.from({ length: countNights(s.from, s.to) }, (_, i) => addDays(s.from, i)) : []);
// Anak boleh memakai jatah dewasa yang tersisa, tidak sebaliknya.
const fits = (room: RoomType, s: Stay) => { const spare = room.maxAdults * s.rooms - s.adults; return spare >= 0 && s.children <= room.maxChildren * s.rooms + spare; };
const dayPrice = (rate: Rate, date: string) => ([5, 6].includes(weekday(date)) ? round(rate.price * 1.2) : rate.price);
const hash = (s: string) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const stock = (room: RoomType, date: string) => { const h = hash(room.id + date) % 29; return h < 3 ? h : 3 + (h % 4); };

function offersFor(hotel: Demo, stay: Stay): Offer[] {
  const dates = stayNights(stay);
  return hotel.rates.map((rate) => {
    const left = dates.length ? Math.min(...dates.map((d) => stock(rate.room, d))) : null;
    const problem: Problem | null = !fits(rate.room, stay) ? 'capacity' : left !== null && left < stay.rooms ? 'sold_out' : null;
    const nights = dates.map((date) => ({ date, total: dayPrice(rate, date) * stay.rooms }));
    return { ratePlanId: rate.id, name: rate.name, mealPlan: rate.meal, roomTypeId: rate.room.id, nightly: rate.price * stay.rooms, total: nights.length ? nights.reduce((n, d) => n + d.total, 0) : null, nights, left, minStay: null, problem };
  });
}
const cost = (o: Offer) => o.total ?? o.nightly;
const cheapest = (offers: Offer[]) => offers.filter((o) => !o.problem).sort((a, b) => cost(a) - cost(b))[0] ?? null;

export const search = (stay: Stay): { cities: string[]; hotels: Hit[] } => ({
  cities: [...new Set(hotels.map((h) => h.city))].sort(),
  hotels: hotels.filter((h) => !stay.city || h.city === stay.city).map((h) => ({ slug: h.slug, name: h.name, city: h.city, area: h.area, category: h.category, summary: h.summary, facilities: h.facilities, photos: h.photos.map((p) => p.url), best: cheapest(offersFor(h, stay)) })),
});
export function getHotel(slug: string, stay: Stay): Hotel | null {
  const hotel = hotels.find((h) => h.slug === slug);
  if (!hotel) return null;
  const { rates: _, ...rest } = hotel, offers = offersFor(hotel, stay);
  return { ...rest, today: today(), offers, best: cheapest(offers) };
}
