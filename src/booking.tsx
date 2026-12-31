import { useEffect, useState } from 'react';
import { savedBookings, saveBooking } from './bookings.ts';
import { cancelBooking, getBooking, type Booking } from './data.ts';
import { dateFull, dateLong, nights, rupiah } from './format.ts';
import { Icon } from './icons.tsx';
import { Failed, Loading, useLoad } from './load.tsx';
import { Link } from './router.tsx';
import { Sheet } from './search.tsx';

const headline: Record<Booking['status'], string> = { confirmed: 'Kamar Anda sudah dipesan', checked_in: 'Anda sedang menginap', checked_out: 'Anda sudah menginap', cancelled: 'Pesanan ini dibatalkan', no_show: 'Tamu tidak datang' };

export function BookingPage({ token }: { token: string }) {
  const { data, failed, retry } = useLoad(() => getBooking(token), token);
  const [changed, setChanged] = useState<Booking>(), [asking, setAsking] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), [copied, setCopied] = useState('');
  const b = changed ?? data;
  useEffect(() => { document.title = b ? `Pesanan ${b.code} | Bobo` : 'Pesanan | Bobo'; if (b) saveBooking({ token, code: b.code, hotel: b.hotel.name, arrival: b.arrival, departure: b.departure }); }, [b, token]);
  if (failed) return <main id="isi"><Failed retry={retry} what="Pesanan" /></main>;
  if (b === undefined) return <main id="isi"><Loading text="Memuat pesanan…" /></main>;
  if (!b) return <main id="isi"><div className="empty"><h1>Pesanan tidak ditemukan</h1><p>Periksa lagi tautannya. Tautan harus dibuka utuh.</p><Link className="btn dark" to="/">Kembali ke beranda</Link></div></main>;
  const h = b.hotel, active = b.status === 'confirmed';
  const copy = () => navigator.clipboard.writeText(location.href).then(() => setCopied('Tautan tersalin'), () => setCopied('Salin tautan dari bilah alamat peramban'));
  const cancel = async () => {
    setBusy(true); setError('');
    try { setChanged(await cancelBooking(token)); setAsking(false); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return <main id="isi" tabIndex={-1} className="receipt">
    <div className="receipt-head"><span className={active || b.status.startsWith('checked') ? 'tick' : 'tick off'}><Icon name={active || b.status.startsWith('checked') ? 'check' : 'close'} size={34} /></span><h1>{headline[b.status]}</h1><p>Kode pesanan <b className="code">{b.code}</b></p></div>
    {active && <p className="note">Simpan tautan halaman ini. Ini bukti pemesanan Anda, dan belum ada email yang dikirim. <button type="button" className="text" onClick={copy}>Salin tautan</button> <span role="status">{copied}</span></p>}
    <section><h2>{h.name}</h2><p>{[h.address, h.city].filter(Boolean).join(', ')}</p>{h.phone && <p>Telepon hotel: <a href={`tel:${h.phone.replace(/[^\d+]/g, '')}`}>{h.phone}</a></p>}</section>
    <section><dl className="rules"><div><dt>Datang</dt><dd>{dateLong(b.arrival)}, mulai {h.checkIn.replace(':', '.')}</dd></div><div><dt>Pulang</dt><dd>{dateLong(b.departure)}, sebelum {h.checkOut.replace(':', '.')}</dd></div><div><dt>Kamar</dt><dd>{b.rooms} {b.roomTypeName}, {b.ratePlanName}</dd></div><div><dt>Tamu</dt><dd>{b.guestName}, {b.adults} dewasa{b.children > 0 && `, ${b.children} anak`}</dd></div></dl></section>
    <section><dl className="sum"><div className="total"><dt>{active ? 'Bayar di hotel' : 'Total saat memesan'}<small>{nights(b.arrival, b.departure)} malam, sudah termasuk pajak dan layanan</small></dt><dd>{rupiah(b.total)}</dd></div></dl></section>
    {active && <section><h2>Pembatalan</h2>{b.canCancel ? <><p>Bisa dibatalkan gratis sampai {dateLong(b.freeCancelUntil!)}.</p><button type="button" className="btn danger" onClick={() => setAsking(true)}>Batalkan pesanan</button></> : <p>{b.freeCancelUntil ? `Batas batal gratis sudah lewat pada ${dateLong(b.freeCancelUntil)}.` : 'Pesanan ini tidak bisa dibatalkan lewat situs.'} Hubungi hotel bila rencana Anda berubah.</p>}</section>}
    <div className="receipt-foot">{h.slug && <Link className="btn" to={`/hotel/${h.slug}`}>Lihat halaman hotel</Link>}<Link className="btn" to="/">Cari hotel lain</Link></div>
    {asking && <Sheet title="Batalkan pesanan?" onClose={() => setAsking(false)} foot={<><button type="button" className="text" onClick={() => setAsking(false)}>Tidak jadi</button><button type="button" className="btn danger-fill" disabled={busy} onClick={cancel}>{busy ? 'Membatalkan…' : 'Batalkan pesanan'}</button></>}><section><p>Kamar di {h.name} untuk {dateFull(b.arrival)} akan dilepas dan bisa dipesan orang lain. Ini tidak bisa diurungkan.</p>{error && <p className="bad" role="alert">{error}</p>}</section></Sheet>}
  </main>;
}

export function BookingsPage() {
  useEffect(() => { document.title = 'Pesanan saya | Bobo'; }, []);
  const list = savedBookings();
  return <main id="isi" tabIndex={-1} className="receipt"><div className="result-head"><h1>Pesanan saya</h1><p>Pesanan yang dibuat atau dibuka di perangkat ini.</p></div>
    {list.length ? <ul className="saved">{list.map((b) => <li key={b.token}><Link to={`/pesanan/${b.token}`}><b>{b.hotel}</b><span>{dateFull(b.arrival)} – {dateFull(b.departure)}</span><span className="code">{b.code}</span></Link></li>)}</ul>
      : <div className="empty"><h2>Belum ada pesanan</h2><p>Setelah memesan, bukti pemesanan bisa dibuka lagi dari sini.</p><Link className="btn dark" to="/">Cari hotel</Link></div>}
  </main>;
}
