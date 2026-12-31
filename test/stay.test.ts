import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hotels, offersFor, cheapest } from '../src/data.ts';
import { checkGuest } from '../src/guest.ts';
import { emptyStay, fits, readStay, stayNights, stayQuery } from '../src/stay.ts';

const NOW = '2026-12-31', read = (q: string) => readStay(new URLSearchParams(q), NOW);

test('alamat dan pilihan menginap bolak-balik sama', () => {
  const s = { city: 'Yogyakarta', from: '2027-01-08', to: '2027-01-10', adults: 3, children: 1, rooms: 2 };
  assert.deepEqual(read(stayQuery(s)), s);
  assert.equal(stayQuery(emptyStay), '');
});
test('tanggal yang tidak sah diabaikan', () => {
  for (const q of ['datang=2026-12-30&pulang=2027-01-02', 'datang=2027-01-05&pulang=2027-01-05', 'datang=2027-02-30&pulang=2027-03-02', 'datang=2027-01-01&pulang=2027-03-01', 'datang=2027-01-01', 'datang=x&pulang=y']) assert.equal(read(q).from + read(q).to, '', q);
  assert.equal(read('dewasa=-1&kamar=99&anak=1.5').adults, 2);
});
test('malam pulang tidak dihitung', () => assert.deepEqual(stayNights(read('datang=2026-12-31&pulang=2027-01-02')), ['2026-12-31', '2027-01-01']));
test('kapasitas dihitung untuk semua kamar', () => {
  const room = { maxAdults: 2, maxChildren: 1 };
  assert.equal(fits(room, { ...emptyStay, adults: 3 }), false);
  assert.equal(fits(room, { ...emptyStay, adults: 3, rooms: 2, children: 3 }), true);
  assert.equal(fits(room, { ...emptyStay, adults: 1, children: 3 }), false);
});
test('total sama dengan jumlah harga tiap malam, dikali kamar', () => {
  const hotel = hotels[0]!, one = offersFor(hotel, read('datang=2027-01-08&pulang=2027-01-11'))[0]!, two = offersFor(hotel, read('datang=2027-01-08&pulang=2027-01-11&kamar=2'))[0]!;
  // Jumat dan Sabtu malam naik 20%, Minggu malam harga biasa.
  assert.deepEqual(one.days.map((d) => d.price), [1_070_000, 1_070_000, 890_000]);
  assert.equal(one.total, 3_030_000); assert.equal(two.total, 6_060_000);
});
test('penawaran termurah tidak pernah yang penuh atau kurang muat', () => {
  for (const h of hotels) for (const q of ['datang=2027-01-01&pulang=2027-01-15', 'dewasa=4', 'dewasa=16']) assert.equal(cheapest(offersFor(h, read(q)))?.problem ?? null, null);
  assert.equal(cheapest(offersFor(hotels[0]!, read('dewasa=16'))), null);
});
test('data tamu diperiksa', () => {
  assert.deepEqual(checkGuest({ name: 'Andi', phone: '+62 812-3456-7890', email: 'a@b.co', notes: '' }), {});
  assert.deepEqual(Object.keys(checkGuest({ name: ' ', phone: '123', email: 'a@b', notes: '' })), ['name', 'phone', 'email']);
});
