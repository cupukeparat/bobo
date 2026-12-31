import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ApiError, book, getHotel, mealText, newToken } from './data.ts';
import { dateFull } from './format.ts';
import { checkGuest, type Guest } from './guest.ts';
import { Breakdown, cancelText, NotFound, offerName } from './hotel.tsx';
import { Icon } from './icons.tsx';
import { place } from './list.tsx';
import { Failed, Loading, useLoad } from './load.tsx';
import { DEMO } from './mode.ts';
import { go, Link, useUrl } from './router.tsx';
import { guestText, readStay, stayQuery } from './stay.ts';

const fields: [keyof Guest, string, string, string, string][] = [
  ['name', 'Nama lengkap', 'text', 'name', 'Sesuai KTP atau paspor'],
  ['phone', 'Nomor WhatsApp', 'tel', 'tel', 'Dipakai hotel bila perlu menghubungi Anda'],
  ['email', 'Email', 'email', 'email', 'Diteruskan ke hotel bersama pesanan Anda'],
];

export function CheckoutPage({ slug }: { slug: string }) {
  const { url, query } = useUrl(), stay = readStay(query), { data: hotel, fresh, failed, retry } = useLoad(() => getHotel(slug, stay), url);
  const [guest, setGuest] = useState<Guest>({ name: '', phone: '', email: '', notes: '' }), [errors, setErrors] = useState<Partial<Record<keyof Guest, string>>>({}), [busy, setBusy] = useState(false), [problem, setProblem] = useState(''), [ended, setEnded] = useState(false);
  // Satu kunci untuk satu pesanan: mengirim ulang setelah koneksi putus tidak membuat pesanan kedua.
  const token = useRef('');
  useEffect(() => { document.title = 'Lengkapi pesanan | bobo'; }, []);
  if (failed) return <main id="isi"><Failed retry={retry} /></main>;
  if (hotel === undefined) return <main id="isi"><Loading text="Memuat pesanan…" /></main>;
  if (!hotel) return <NotFound />;
  const offer = hotel.offers.find((o) => o.ratePlanId === query.get('harga')), photo = hotel.photos.find((p) => p.roomTypeId === offer?.roomTypeId) ?? hotel.photos[0], back = `/hotel/${slug}${stayQuery(stay, { harga: query.get('harga') ?? '' })}`;
  if (!offer || offer.problem || offer.total === null) return <main id="isi"><div className="empty"><h1>Kamar ini perlu dipilih ulang</h1><p>Tanggalnya sudah lewat, belum lengkap, atau kamarnya sudah penuh.</p><Link className="btn dark" to={back}>Kembali ke {hotel.name}</Link></div></main>;

  const total = offer.total, submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !fresh) return;
    const found = checkGuest(guest); setErrors(found);
    const first = fields.find(([k]) => found[k]);
    if (first) { document.getElementById(`tamu-${first[0]}`)?.focus(); return; }
    if (DEMO) { setEnded(true); scrollTo(0, 0); return; }
    setBusy(true); setProblem(''); token.current ||= newToken();
    try {
      await book(slug, {
        token: token.current, ratePlanId: offer.ratePlanId, arrival: stay.from, departure: stay.to, adults: stay.adults, children: stay.children, rooms: stay.rooms,
        guest: { name: guest.name.trim(), phone: guest.phone.trim(), email: guest.email.trim() }, notes: guest.notes.trim() || undefined, payment: 'hotel', expectedTotal: total,
      });
      go(`/pesanan/${token.current}`, { replace: true });
    } catch (err) {
      setProblem((err as Error).message); setBusy(false);
      if (err instanceof ApiError && ['price_changed', 'not_available'].includes(err.code)) retry();
    }
  };
  if (ended) return <main id="isi"><div className="empty" role="status"><h1>Ini akhir dari contoh pemesanan</h1><p>Tidak ada kamar yang dipesan, dan data yang Anda isi tidak dikirim ke mana pun.</p><Link className="btn dark" to="/">Kembali ke beranda</Link></div></main>;
  return <main id="isi" tabIndex={-1} className="checkout">
    <div className="title"><Link className="round" to={back} aria-label="Kembali ke hotel"><Icon name="left" size={18} /></Link><h1>Lengkapi pesanan</h1></div>
    <div className="columns">
      <form noValidate onSubmit={submit}>
        <section><h2>Data tamu</h2>{fields.map(([k, label, type, auto, hint]) => <label key={k} className="field"><span>{label}</span><input id={`tamu-${k}`} type={type} autoComplete={auto} value={guest[k]} aria-invalid={Boolean(errors[k])} aria-describedby={`ket-${k}`} onChange={(e) => { setGuest({ ...guest, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); }} /><small id={`ket-${k}`} className={errors[k] ? 'bad' : ''}>{errors[k] ?? hint}</small></label>)}
          <label className="field"><span>Permintaan khusus (boleh kosong)</span><textarea rows={3} maxLength={500} value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} /><small>Hotel akan mengusahakan, tetapi tidak selalu bisa memenuhi.</small></label></section>
        <section><h2>Pembayaran</h2><div className="rates"><label><input type="radio" name="bayar" defaultChecked /><span>Bayar di hotel<small>Bayar saat datang. Tidak ada yang ditagih sekarang.</small></span></label><label><input type="radio" name="bayar" disabled /><span>Virtual account atau QRIS<small>Belum tersedia</small></span></label></div></section>
        <section><h2>Pembatalan</h2><p>{cancelText(hotel.freeCancelDays, stay.from)}.</p></section>
        {problem && <p className="note alert" role="alert">{problem}</p>}
        <button type="submit" className="btn moon big-btn" disabled={busy || !fresh}>{busy ? 'Memesan…' : 'Pesan sekarang'}</button>
      </form>
      <aside><div className="book"><div className="mini">{photo && <img src={`${photo.url}?size=thumb`} alt="" />}<div><b>{hotel.name}</b><small>{place(hotel)}</small><small>{offerName(hotel, offer)} ({mealText[offer.mealPlan].toLowerCase()})</small></div></div>
        <dl className="rules"><div><dt>Datang</dt><dd>{dateFull(stay.from)}, mulai {hotel.checkIn.replace(':', '.')}</dd></div><div><dt>Pulang</dt><dd>{dateFull(stay.to)}, sebelum {hotel.checkOut.replace(':', '.')}</dd></div><div><dt>Tamu</dt><dd>{guestText(stay)}</dd></div></dl><Link to={back}>Ubah pilihan</Link>
        <Breakdown offer={offer} /></div></aside>
    </div></main>;
}
