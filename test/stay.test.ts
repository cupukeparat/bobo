import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newToken } from '../src/data.ts';
import { checkGuest } from '../src/guest.ts';
import { emptyStay, readStay, stayParams, stayQuery } from '../src/stay.ts';

const read = (q: string) => readStay(new URLSearchParams(q), '2026-12-31');
const trip = { city: 'Yogyakarta', from: '2027-01-08', to: '2027-01-10', adults: 3, children: 1, rooms: 2 };

test('alamat dan pilihan menginap bolak-balik sama', () => {
  assert.deepEqual(read(stayQuery(trip)), trip);
  assert.equal(stayQuery(emptyStay), '');
});
test('tanggal dan jumlah yang tidak sah diabaikan', () => {
  for (const q of ['datang=2026-12-30&pulang=2027-01-02', 'datang=2027-01-05&pulang=2027-01-05', 'datang=2027-02-30&pulang=2027-03-02', 'datang=2027-01-01&pulang=2027-03-01', 'datang=2027-01-01', 'datang=x&pulang=y']) assert.equal(read(q).from + read(q).to, '', q);
  const odd = read('dewasa=-1&kamar=99&anak=1.5');
  assert.deepEqual([odd.adults, odd.rooms, odd.children], [2, 1, 0]);
  assert.equal(read('dewasa=1&kamar=3').rooms, 1);
});
test('permintaan ke PMS memakai nama yang dipahami API', () => {
  assert.equal(stayParams(trip, true), 'adults=3&children=1&rooms=2&city=Yogyakarta&arrival=2027-01-08&departure=2027-01-10');
  assert.equal(stayParams(emptyStay, true), 'adults=2&children=0&rooms=1');
});
test('kunci pesanan berbentuk 32 byte base64url dan selalu baru', () => {
  assert.match(newToken(), /^[A-Za-z0-9_-]{43}$/); assert.notEqual(newToken(), newToken());
});
test('data tamu diperiksa', () => {
  assert.deepEqual(checkGuest({ name: 'Andi', phone: '+62 812-3456-7890', email: 'a@b.co', notes: '' }), {});
  assert.deepEqual(Object.keys(checkGuest({ name: ' ', phone: '123', email: 'a@b', notes: '' })), ['name', 'phone', 'email']);
});
