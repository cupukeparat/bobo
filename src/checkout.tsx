import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DEMO, getHotel, mealText } from './data.ts';
import { dateFull } from './format.ts';
import { checkGuest, type Guest } from './guest.ts';
import { Icon } from './icons.tsx';
import { Failed, useLoad } from './list.tsx';
import { Breakdown, NotFound } from './hotel.tsx';
import { Link, useUrl } from './router.tsx';
import { Scene } from './scene.tsx';
import { guestText, readStay, stayQuery } from './stay.ts';

const fields: [keyof Guest, string, string, string, string][] = [
  ['name', 'Nama lengkap', 'text', 'name', 'Sesuai KTP atau paspor'],
  ['phone', 'Nomor WhatsApp', 'tel', 'tel', 'Dipakai hotel bila perlu menghubungi Anda'],
  ['email', 'Email', 'email', 'email', 'Bukti pemesanan dikirim ke sini'],
];

export function CheckoutPage({ slug }: { slug: string }) {
  const { url, query } = useUrl(), stay = readStay(query), { data, failed, retry } = useLoad(() => getHotel(slug, stay), url);
  const [guest, setGuest] = useState<Guest>({ name: '', phone: '', email: '', notes: '' }), [errors, setErrors] = useState<Partial<Record<keyof Guest, string>>>({}), [done, setDone] = useState(false);
  const doneTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => { document.title = 'Lengkapi pesanan | Bobo'; }, []);
  useEffect(() => { if (done) { scrollTo(0, 0); doneTitle.current?.focus(); } }, [done]);
  if (failed) return <main id="isi"><Failed retry={retry} /></main>;
  if (data === undefined) return <main id="isi"><div className="loading" role="status">Memuat pesanan…</div></main>;
  if (!data) return <NotFound />;
  const { hotel, offers } = data, offer = offers.find((o) => o.rate.id === query.get('harga')), back = `/hotel/${slug}${stayQuery(stay, { harga: query.get('harga') ?? '' })}`;
  if (!offer || offer.problem || offer.total === null) return <main id="isi"><div className="empty"><h1>Kamar ini perlu dipilih ulang</h1><p>Tanggalnya sudah lewat, belum lengkap, atau kamarnya sudah penuh.</p><Link className="btn dark" to={back}>Kembali ke {hotel.name}</Link></div></main>;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = checkGuest(guest); setErrors(found);
    const first = fields.find(([k]) => found[k]);
    if (first) document.getElementById(`tamu-${first[0]}`)?.focus(); else setDone(true);
  };
  if (done) return <main id="isi" className="done"><span className="tick"><Icon name="check" size={34} /></span><h1 tabIndex={-1} ref={doneTitle}>Ini akhir dari contoh pemesanan</h1>
    <p>Tidak ada kamar yang dipesan, tidak ada pembayaran, dan data yang Anda isi tidak dikirim ke mana pun. Setelah situs terhubung ke hotel, bukti pemesanan akan tampil di halaman ini.</p><Link className="btn dark" to="/">Kembali ke beranda</Link></main>;
  return <main id="isi" tabIndex={-1} className="checkout">
    <div className="title"><Link className="round" to={back} aria-label="Kembali ke hotel"><Icon name="left" size={18} /></Link><h1>Lengkapi pesanan</h1></div>
    <div className="columns">
      <form noValidate onSubmit={submit}>
        <section><h2>Data tamu</h2>{fields.map(([k, label, type, auto, hint]) => <label key={k} className="field"><span>{label}</span><input id={`tamu-${k}`} type={type} autoComplete={auto} value={guest[k]} aria-invalid={Boolean(errors[k])} aria-describedby={`ket-${k}`} onChange={(e) => { setGuest({ ...guest, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }); }} /><small id={`ket-${k}`} className={errors[k] ? 'bad' : ''}>{errors[k] ?? hint}</small></label>)}
          <label className="field"><span>Permintaan khusus (boleh kosong)</span><textarea rows={3} maxLength={500} value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} /><small>Hotel akan mengusahakan, tetapi tidak selalu bisa memenuhi.</small></label></section>
        <section><h2>Pembayaran</h2><p className="note">Pembayaran belum tersedia. Pilihan cara bayar akan tampil di sini.</p></section>
        <button type="submit" className="btn moon big-btn">{DEMO ? 'Selesaikan contoh' : 'Pesan sekarang'}</button>
      </form>
      <aside><div className="book"><div className="mini"><Scene look={hotel.look} shot="kamar" /><div><b>{hotel.name}</b><small>{hotel.area}, {hotel.city}</small><small>{offer.room.name}, {mealText[offer.rate.meal].toLowerCase()}</small></div></div>
        <dl className="rules"><div><dt>Datang</dt><dd>{dateFull(stay.from)}, mulai {hotel.checkIn}</dd></div><div><dt>Pulang</dt><dd>{dateFull(stay.to)}, sebelum {hotel.checkOut}</dd></div><div><dt>Tamu</dt><dd>{guestText(stay)}</dd></div></dl><Link to={back}>Ubah pilihan</Link>
        <Breakdown offer={offer} stay={stay} /></div></aside>
    </div></main>;
}
