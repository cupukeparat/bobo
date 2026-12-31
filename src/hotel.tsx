import { useEffect, useState } from 'react';
import { categoryText, facilityText, getHotel, mealText, type Hotel, type Offer, type RoomType } from './data.ts';
import { addDays, dateFull, dayMonth, rupiah } from './format.ts';
import { Icon } from './icons.tsx';
import { Heart, place } from './list.tsx';
import { Failed, Loading, useLoad } from './load.tsx';
import { go, Link, useUrl } from './router.tsx';
import { Calendar, Guests, Sheet, useDismiss, useMedia } from './search.tsx';
import { guestText, readStay, stayQuery, type Stay } from './stay.ts';

export const NotFound = () => <main id="isi" tabIndex={-1}><div className="empty"><h1>Halaman tidak ditemukan</h1><p>Tautannya mungkin salah atau hotelnya sudah tidak dijual di sini.</p><Link className="btn dark" to="/">Kembali ke beranda</Link></div></main>;

const problemText = (o: Offer, s: Stay) => ({
  sold_out: o.left ? `Tersisa ${o.left} kamar, kurang dari ${s.rooms} yang dipilih` : 'Penuh di tanggal ini',
  capacity: `Tidak cukup untuk ${s.adults + s.children} tamu dalam ${s.rooms} kamar`,
  min_stay: `Minimal menginap ${o.minStay} malam`, closed: 'Tidak dijual untuk tanggal ini',
});
export const cancelText = (days: number | null, arrival: string) => days === null ? 'Tidak bisa dibatalkan lewat situs' : arrival ? `Gratis sampai ${dateFull(addDays(arrival, -days))}` : days ? `Gratis sampai ${days} hari sebelum datang` : 'Gratis sampai hari kedatangan';
export const offerName = (h: Hotel, o: Offer) => `${h.rooms.find((r) => r.id === o.roomTypeId)?.name ?? ''}, ${o.name}`;

// Panel bisa terbuka di bawah tepi layar; geser secukupnya supaya terlihat utuh.
const showAll = (el: HTMLDivElement | null) => { el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };

export function Breakdown({ offer }: { offer: Offer }) {
  // Malam dengan harga sama digabung menjadi satu baris.
  const groups = new Map<number, number>();
  for (const d of offer.nights) groups.set(d.total, (groups.get(d.total) ?? 0) + 1);
  return <dl className="sum">{[...groups].map(([price, n]) => <div key={price}><dt>{rupiah(price)} × {n} malam</dt><dd>{rupiah(price * n)}</dd></div>)}
    <div className="total"><dt>Total<small>Sudah termasuk pajak dan layanan</small></dt><dd>{rupiah(offer.total ?? 0)}</dd></div></dl>;
}

function Room({ hotel, room, stay, chosen, onChoose }: { hotel: Hotel; room: RoomType; stay: Stay; chosen?: string; onChoose: (id: string) => void }) {
  const offers = hotel.offers.filter((o) => o.roomTypeId === room.id), photo = hotel.photos.find((p) => p.roomTypeId === room.id);
  const left = offers[0]?.left ?? null, off = offers.every((o) => o.problem);
  const facts = [room.beds, room.sizeM2 && `${room.sizeM2} m²`, `hingga ${room.maxAdults} dewasa${room.maxChildren ? ` dan ${room.maxChildren} anak` : ''} per kamar`].filter(Boolean).join(', ');
  return <article className={['room', off && 'off', !photo && 'plain'].filter(Boolean).join(' ')}>{photo && <img src={`${photo.url}?size=thumb`} alt={`Foto ${room.name}`} loading="lazy" />}
    <div><h3>{room.name}</h3>{room.description && <p>{room.description}</p>}<p>{facts}</p>
      {!off && left !== null && left <= 2 && <p className="warn">Tersisa {left} kamar</p>}
      <div className="rates">{offers.map((o) => <label key={o.ratePlanId}><input type="radio" name="harga" checked={chosen === o.ratePlanId} disabled={Boolean(o.problem)} onChange={() => onChoose(o.ratePlanId)} /><span>{o.name}<small>{o.problem ? <b className="bad">{problemText(o, stay)[o.problem]}</b> : mealText[o.mealPlan]}</small></span><span className="amount"><b>{rupiah(o.total ?? o.nightly)}</b><small>{o.total !== null ? `${o.nights.length} malam` : 'per malam'}</small></span></label>)}</div>
    </div></article>;
}

export function HotelPage({ slug }: { slug: string }) {
  const { url, path, query } = useUrl(), stay = readStay(query);
  const { data: hotel, fresh, failed, retry } = useLoad(() => getHotel(slug, stay), `${slug}${stayQuery(stay)}`);
  const [dates, setDates] = useState({ from: stay.from, to: stay.to }), [open, setOpen] = useState<'dates' | 'guests' | null>(null), [gallery, setGallery] = useState(false);
  const narrow = useMedia('(max-width: 940px)'), oneMonth = useMedia('(max-width: 760px)'), box = useDismiss(open !== null && !narrow, () => setOpen(null));
  useEffect(() => { if (hotel) document.title = `${hotel.name}, ${hotel.city} | Bobo`; }, [hotel]);
  useEffect(() => { setDates({ from: stay.from, to: stay.to }); }, [url]);
  if (failed) return <main id="isi"><Failed retry={retry} /></main>;
  if (hotel === undefined) return <main id="isi"><Loading text="Memuat hotel…" /></main>;
  if (!hotel) return <NotFound />;

  const wanted = query.get('harga') ?? '', best = hotel.offers.find((o) => o.ratePlanId === wanted && !o.problem) ?? hotel.best;
  const set = (s: Partial<Stay>, rate = wanted) => go(`${path}${stayQuery({ ...stay, ...s }, { harga: rate })}`, { replace: true, keepScroll: true });
  const pickDates = (d: { from: string; to: string }) => { setDates(d); if (d.to) set(d); };
  const clearDates = () => { setDates({ from: '', to: '' }); set({ from: '', to: '' }); };
  const calendar = <Calendar stay={{ ...stay, ...dates }} months={oneMonth ? 1 : 2} onChange={pickDates} />;
  const openDates = () => { if (narrow) document.getElementById('tanggal')?.scrollIntoView({ behavior: 'smooth' }); else setOpen('dates'); };
  const book = () => { if (!best || !fresh) return; if (stay.from) go(`/pesan/${slug}${stayQuery(stay, { harga: best.ratePlanId })}`); else openDates(); };
  const price = !fresh ? <span role="status">Menghitung harga…</span> : !best ? <b>Tidak tersedia</b> : best.total !== null ? <><b>{rupiah(best.total)}</b><span> untuk {best.nights.length} malam</span></> : <><small>Mulai </small><b>{rupiah(best.nightly)}</b><span> per malam</span></>;
  const own = hotel.photos.filter((p) => !p.roomTypeId), photos = [...own, ...hotel.photos.filter((p) => p.roomTypeId)];
  const shown = photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : 1, roomName = (id: string | null) => hotel.rooms.find((r) => r.id === id)?.name ?? hotel.name;

  return <main id="isi" tabIndex={-1} className="hotel">
    <div className="title"><div><h1>{hotel.name}</h1><p>{place(hotel)}</p></div><Heart hotel={hotel} text /></div>
    <div className={`gallery g${shown}`}><button type="button" onClick={() => setGallery(true)} aria-label="Lihat semua foto">{photos.slice(0, shown).map((p, i) => <img key={p.url} src={i ? `${p.url}?size=thumb` : p.url} alt="" />)}</button>{photos.length > 1 && <span className="btn all" aria-hidden="true"><Icon name="grid" size={16} />{photos.length} foto</span>}</div>
    <div className="columns">
      <div className="info">
        <section><h2>{hotel.summary}</h2><p className="prose">{hotel.description}</p></section>
        <section><h2>Fasilitas</h2><ul className="facilities">{hotel.facilities.map((f) => <li key={f}><Icon name={f} />{facilityText[f]}</li>)}<li><Icon name={hotel.category} />{categoryText[hotel.category]}</li></ul></section>
        <section id="kamar" aria-busy={!fresh} className={fresh ? '' : 'stale'}><h2>Pilih kamar</h2><p>{stay.from ? `Harga total ${dayMonth(stay.from)} – ${dayMonth(stay.to)}, ${guestText(stay)}.` : 'Harga per malam. Pilih tanggal untuk melihat harga total dan sisa kamar.'}</p>
          {hotel.rooms.map((r) => <Room key={r.id} hotel={hotel} room={r} stay={stay} chosen={best?.ratePlanId} onChoose={(id) => set({}, id)} />)}</section>
        <section id="tanggal"><h2>{stay.from && dates.to ? `${dateFull(stay.from)} – ${dateFull(stay.to)}` : dates.from ? 'Pilih tanggal pulang' : 'Pilih tanggal datang'}</h2>{calendar}{dates.from && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}</section>
        {narrow && <section><h2>Tamu dan kamar</h2><Guests stay={stay} onChange={set} /></section>}
        <section><h2>Aturan menginap</h2><dl className="rules"><div><dt>Datang mulai</dt><dd>{hotel.checkIn.replace(':', '.')}</dd></div><div><dt>Pulang paling lambat</dt><dd>{hotel.checkOut.replace(':', '.')}</dd></div><div><dt>Pembatalan</dt><dd>{cancelText(hotel.freeCancelDays, stay.from)}</dd></div></dl>{hotel.houseRules && <p className="prose">{hotel.houseRules}</p>}</section>
        <section><h2>Alamat</h2><p>{hotel.address}, {hotel.city}</p><p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name}, ${hotel.address}, ${hotel.city}`)}`} target="_blank" rel="noreferrer">Buka di Google Maps</a></p></section>
      </div>
      {!narrow && <aside><div className="book" ref={box}><p className="big">{price}</p>{best && fresh && <p className="which">{offerName(hotel, best)}</p>}
        <div className="pickers"><button type="button" aria-expanded={open === 'dates'} onClick={() => setOpen(open === 'dates' ? null : 'dates')}><span><b>Datang</b>{dates.from ? dateFull(dates.from) : 'Pilih tanggal'}</span><span><b>Pulang</b>{dates.to ? dateFull(dates.to) : 'Pilih tanggal'}</span></button><button type="button" aria-expanded={open === 'guests'} onClick={() => setOpen(open === 'guests' ? null : 'guests')}><span><b>Tamu</b>{guestText(stay)}</span></button></div>
        {open && <div className={`drop ${open}`} key={open} ref={showAll}>{open === 'dates' ? calendar : <Guests stay={stay} onChange={set} />}<div className="drop-foot">{open === 'dates' && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}<button type="button" className="btn dark" onClick={() => setOpen(null)}>Selesai</button></div></div>}
        <button type="button" className="btn moon wide" disabled={!best || !fresh} onClick={book}>{!best ? 'Ubah tanggal atau tamu' : stay.from ? 'Lanjut memesan' : 'Pilih tanggal'}</button>
        {best && fresh && stay.from && <Breakdown offer={best} />}</div></aside>}
    </div>
    {narrow && <div className="book-bar"><div>{price}<small>{stay.from ? `${dayMonth(stay.from)} – ${dayMonth(stay.to)}` : 'Belum pilih tanggal'}</small></div><button type="button" className="btn moon" disabled={!best || !fresh} onClick={book}>{stay.from ? 'Pesan' : 'Pilih tanggal'}</button></div>}
    {gallery && <Sheet title={hotel.name} onClose={() => setGallery(false)}><div className="shots">{photos.map((p) => <figure key={p.url}><img src={p.url} alt={`Foto ${roomName(p.roomTypeId)}`} loading="lazy" />{p.roomTypeId && <figcaption>{roomName(p.roomTypeId)}</figcaption>}</figure>)}</div></Sheet>}
  </main>;
}
