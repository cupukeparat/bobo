import { useEffect, useState } from 'react';
import { categoryText, cheapest, facilityText, getHotel, mealText, type Hotel, type Offer, type RoomType } from './data.ts';
import { dateFull, dayMonth, rupiah } from './format.ts';
import { Icon } from './icons.tsx';
import { Failed, Heart, shotsOf, useLoad } from './list.tsx';
import { go, Link, useUrl } from './router.tsx';
import { Scene, shotText } from './scene.tsx';
import { Calendar, Guests, Sheet, useDismiss, useMedia } from './search.tsx';
import { guestText, readStay, stayQuery, type Stay } from './stay.ts';

export const NotFound = () => <main id="isi" tabIndex={-1}><div className="empty"><h1>Halaman tidak ditemukan</h1><p>Tautannya mungkin salah atau hotelnya sudah tidak dijual di sini.</p><Link className="btn dark" to="/">Kembali ke beranda</Link></div></main>;

const offerProblem = (o: Offer, s: Stay) => o.problem === 'penuh' ? (o.left ? `Tersisa ${o.left} kamar, kurang dari ${s.rooms} yang dipilih` : 'Penuh di tanggal ini') : o.problem === 'kapasitas' ? `Tidak cukup untuk ${s.adults + s.children} tamu dalam ${s.rooms} kamar` : '';

// Panel bisa terbuka di bawah tepi layar; geser secukupnya supaya terlihat utuh.
const showAll = (el: HTMLDivElement | null) => { el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };

export function Breakdown({ offer, stay }: { offer: Offer; stay: Stay }) {
  // Malam dengan harga sama digabung menjadi satu baris.
  const groups = new Map<number, number>();
  for (const d of offer.days) groups.set(d.price, (groups.get(d.price) ?? 0) + 1);
  return <dl className="sum">{[...groups].map(([price, n]) => <div key={price}><dt>{rupiah(price / stay.rooms)} × {n} malam{stay.rooms > 1 && ` × ${stay.rooms} kamar`}</dt><dd>{rupiah(price * n)}</dd></div>)}
    <div className="total"><dt>Total<small>Sudah termasuk pajak dan layanan</small></dt><dd>{rupiah(offer.total ?? 0)}</dd></div></dl>;
}

function Room({ hotel, room, offers, stay, chosen, onChoose }: { hotel: Hotel; room: RoomType; offers: Offer[]; stay: Stay; chosen?: string; onChoose: (id: string) => void }) {
  const problem = offerProblem(offers[0]!, stay), left = offers[0]!.left;
  return <article className={problem ? 'room off' : 'room'}><Scene look={hotel.look} shot="kamar" />
    <div><h3>{room.name}</h3><p>{room.description}</p><p>{room.beds}, {room.size} m², hingga {room.maxAdults} dewasa{room.maxChildren > 0 && ` dan ${room.maxChildren} anak`}</p>
      {problem ? <p className="warn">{problem}</p> : left !== null && left <= 2 && <p className="warn">Tersisa {left} kamar</p>}
      <div className="rates">{offers.map((o) => <label key={o.rate.id}><input type="radio" name="harga" checked={chosen === o.rate.id} disabled={Boolean(problem)} onChange={() => onChoose(o.rate.id)} /><span>{mealText[o.rate.meal]}</span><span className="amount"><b>{rupiah(o.total ?? o.rate.price)}</b><small>{o.total !== null ? `${o.days.length} malam` : 'per malam'}</small></span></label>)}</div>
    </div></article>;
}

export function HotelPage({ slug }: { slug: string }) {
  const { url, path, query } = useUrl(), stay = readStay(query);
  const { data, failed, retry } = useLoad(() => getHotel(slug, stay), url);
  const [dates, setDates] = useState({ from: stay.from, to: stay.to }), [open, setOpen] = useState<'dates' | 'guests' | null>(null), [gallery, setGallery] = useState(false);
  const narrow = useMedia('(max-width: 940px)'), oneMonth = useMedia('(max-width: 760px)'), box = useDismiss(open !== null && !narrow, () => setOpen(null));
  const hotel = data?.hotel;
  useEffect(() => { if (hotel) document.title = `${hotel.name}, ${hotel.city} | bobo`; }, [hotel]);
  if (failed) return <main id="isi"><Failed retry={retry} /></main>;
  if (data === undefined) return <main id="isi"><div className="loading" role="status">Memuat hotel…</div></main>;
  if (!data || !hotel) return <NotFound />;

  const wanted = query.get('harga') ?? '', picked = data.offers.find((o) => o.rate.id === wanted && !o.problem), best = picked ?? cheapest(data.offers);
  const set = (s: Partial<Stay>, rate = wanted) => go(`${path}${stayQuery({ ...stay, ...s }, { harga: rate })}`, { replace: true, keepScroll: true });
  const pickDates = (d: { from: string; to: string }) => { setDates(d); if (d.to) set(d); };
  const clearDates = () => { setDates({ from: '', to: '' }); set({ from: '', to: '' }); };
  const calendar = <Calendar stay={{ ...stay, ...dates }} months={oneMonth ? 1 : 2} onChange={pickDates} />;
  const shots = shotsOf(hotel), book = () => best && (stay.from ? go(`/pesan/${slug}${stayQuery(stay, { harga: best.rate.id })}`) : openDates());
  const openDates = () => { if (narrow) document.getElementById('tanggal')?.scrollIntoView({ behavior: 'smooth' }); else setOpen('dates'); };
  const price = !best ? <b>Tidak tersedia</b> : best.total !== null ? <><b>{rupiah(best.total)}</b><span> untuk {best.days.length} malam</span></> : <><small>Mulai </small><b>{rupiah(best.rate.price)}</b><span> per malam</span></>;

  return <main id="isi" tabIndex={-1} className="hotel">
    <div className="title"><div><h1>{hotel.name}</h1><p>{hotel.area}, {hotel.city}</p></div><Heart hotel={hotel} text /></div>
    <div className="gallery"><button type="button" onClick={() => setGallery(true)} aria-label="Lihat semua gambar">{[...shots, ...shots].slice(0, 5).map((s, i) => <Scene key={i} look={hotel.look} shot={i < shots.length ? s : 'luar'} />)}</button><span className="btn all" aria-hidden="true"><Icon name="grid" size={16} />Lihat semua gambar</span></div>
    <div className="columns">
      <div className="info">
        <section><h2>{hotel.summary}</h2><p>{hotel.description}</p></section>
        <section><h2>Fasilitas</h2><ul className="facilities">{hotel.facilities.map((f) => <li key={f}><Icon name={f} />{facilityText[f]}</li>)}<li><Icon name={hotel.category} />{categoryText[hotel.category]}</li></ul></section>
        <section id="kamar"><h2>Pilih kamar</h2><p>{stay.from ? `Harga total ${dayMonth(stay.from)} – ${dayMonth(stay.to)}, ${guestText(stay)}.` : 'Harga per malam. Pilih tanggal untuk melihat harga total dan sisa kamar.'}</p>
          {hotel.rooms.map((r) => <Room key={r.id} hotel={hotel} room={r} offers={data.offers.filter((o) => o.room.id === r.id)} stay={stay} chosen={best?.rate.id} onChoose={(id) => set({}, id)} />)}</section>
        <section id="tanggal"><h2>{stay.from ? `${dateFull(stay.from)} – ${dateFull(stay.to)}` : dates.from ? 'Pilih tanggal pulang' : 'Pilih tanggal datang'}</h2>{calendar}{dates.from && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}</section>
        {narrow && <section><h2>Tamu dan kamar</h2><Guests stay={stay} onChange={set} /></section>}
        <section><h2>Aturan menginap</h2><dl className="rules"><div><dt>Datang mulai</dt><dd>{hotel.checkIn}</dd></div><div><dt>Pulang paling lambat</dt><dd>{hotel.checkOut}</dd></div><div><dt>Pembatalan</dt><dd>Mengikuti aturan hotel</dd></div></dl></section>
        <section><h2>Ulasan tamu</h2><p>Belum ada ulasan. Ulasan akan tampil di sini setelah tamu menginap.</p></section>
      </div>
      {!narrow && <aside><div className="book" ref={box}><p className="big">{price}</p>{best && <p className="which">{best.room.name}, {mealText[best.rate.meal].toLowerCase()}</p>}
        <div className="pickers"><button type="button" aria-expanded={open === 'dates'} onClick={() => setOpen(open === 'dates' ? null : 'dates')}><span><b>Datang</b>{dates.from ? dateFull(dates.from) : 'Pilih tanggal'}</span><span><b>Pulang</b>{dates.to ? dateFull(dates.to) : 'Pilih tanggal'}</span></button><button type="button" aria-expanded={open === 'guests'} onClick={() => setOpen(open === 'guests' ? null : 'guests')}><span><b>Tamu</b>{guestText(stay)}</span></button></div>
        {open && <div className={`drop ${open}`} key={open} ref={showAll}>{open === 'dates' ? calendar : <Guests stay={stay} onChange={set} />}<div className="drop-foot">{open === 'dates' && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}<button type="button" className="btn dark" onClick={() => setOpen(null)}>Selesai</button></div></div>}
        <button type="button" className="btn moon wide" disabled={!best} onClick={book}>{!best ? 'Ubah tanggal atau tamu' : stay.from ? 'Lanjut memesan' : 'Pilih tanggal'}</button>
        {best && stay.from && <Breakdown offer={best} stay={stay} />}</div></aside>}
    </div>
    {narrow && <div className="book-bar"><div>{price}<small>{stay.from ? `${dayMonth(stay.from)} – ${dayMonth(stay.to)}` : 'Belum pilih tanggal'}</small></div><button type="button" className="btn moon" disabled={!best} onClick={book}>{stay.from ? 'Pesan' : 'Pilih tanggal'}</button></div>}
    {gallery && <Sheet title="Gambar hotel" onClose={() => setGallery(false)}><div className="shots">{shots.map((s) => <figure key={s}><Scene look={hotel.look} shot={s} label={shotText[s]} /><figcaption>{shotText[s]}</figcaption></figure>)}</div></Sheet>}
  </main>;
}
