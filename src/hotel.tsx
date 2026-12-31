import { useEffect, useState } from 'react';
import { categoryText, facilityText, getHotel, mealText, type Facility, type FacilityGroup, type Hotel, type Offer, type RoomType } from './data.ts';
import { addDays, dateFull, dayMonth, rupiah } from './format.ts';
import { Icon } from './icons.tsx';
import { Heart, place } from './list.tsx';
import { Failed, Loading, useLoad } from './load.tsx';
import { DEMO } from './mode.ts';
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

export function Breakdown({ offer, total = true }: { offer: Offer; total?: boolean }) {
  // Malam dengan harga sama digabung menjadi satu baris.
  const groups = new Map<number, number>();
  for (const d of offer.nights) groups.set(d.total, (groups.get(d.total) ?? 0) + 1);
  return <dl className="sum">{[...groups].map(([price, n]) => <div key={price}><dt>{rupiah(price)} × {n} malam</dt><dd>{rupiah(price * n)}</dd></div>)}
    {total && <div className="total"><dt>Total<small>Sudah termasuk pajak dan layanan</small></dt><dd>{rupiah(offer.total ?? 0)}</dd></div>}</dl>;
}

const total = (g: FacilityGroup[]) => g.reduce((n, x) => n + x.items.length, 0);
const Groups = ({ groups }: { groups: FacilityGroup[] }) => <div className="groups">{groups.map((g) => <section key={g.title}><h3>{g.title}</h3><ul>{g.items.map((i) => <li key={i.label}><Icon name="check" size={16} />{i.label}</li>)}</ul></section>)}</div>;

function Room({ hotel, room, stay, chosen, onChoose, onDetail }: { onDetail: () => void; hotel: Hotel; room: RoomType; stay: Stay; chosen?: string; onChoose: (id: string) => void }) {
  const offers = hotel.offers.filter((o) => o.roomTypeId === room.id), photos = hotel.photos.filter((p) => p.roomTypeId === room.id), photo = photos[0], has = room.facilityGroups.flatMap((g) => g.items.map((i) => i.label));
  const left = offers[0]?.left ?? null, off = offers.every((o) => o.problem);
  const facts = [room.beds, room.sizeM2 && `${room.sizeM2} m²`, `hingga ${room.maxAdults} dewasa${room.maxChildren ? ` dan ${room.maxChildren} anak` : ''} per kamar`].filter(Boolean).join(', ');
  return <article className={['room', off && 'off', !photo && 'plain'].filter(Boolean).join(' ')}>{photo && <button type="button" className="room-photo" aria-label={`Lihat foto dan fasilitas ${room.name}`} onClick={onDetail}><img src={`${photo.url}?size=thumb`} alt="" loading="lazy" />{photos.length > 1 && <span>{photos.length} foto</span>}</button>}
    <div><h3>{room.name}</h3>{room.description && <p>{room.description}</p>}<p>{facts}</p>
      {has.length > 0 && <p className="has">{has.slice(0, 5).join(' · ')}</p>}{(has.length > 5 || photos.length > 1) && <button type="button" className="text" onClick={onDetail}>Lihat foto dan semua fasilitas</button>}
      {!off && left !== null && left <= 2 && <p className="warn">Tersisa {left} kamar</p>}
      <div className="rates">{offers.map((o) => <label key={o.ratePlanId}><input type="radio" name="harga" checked={chosen === o.ratePlanId} disabled={Boolean(o.problem)} onChange={() => onChoose(o.ratePlanId)} /><span>{o.name}<small>{o.problem ? <b className="bad">{problemText(o, stay)[o.problem]}</b> : mealText[o.mealPlan]}</small></span><span className="amount"><b>{rupiah(o.total ?? o.nightly)}</b><small>{o.total !== null ? `${o.nights.length} malam` : 'per malam'}</small></span></label>)}</div>
    </div></article>;
}

export function HotelPage({ slug }: { slug: string }) {
  const { url, path, query } = useUrl(), stay = readStay(query);
  const { data: hotel, fresh, failed, retry } = useLoad(() => getHotel(slug, stay), `${slug}${stayQuery(stay)}`);
  const [dates, setDates] = useState({ from: stay.from, to: stay.to }), [open, setOpen] = useState<'dates' | 'guests' | null>(null), [sheet, setSheet] = useState<'dates' | 'guests' | null>(null), [gallery, setGallery] = useState(false), [detail, setDetail] = useState<string | null>(null);
  const narrow = useMedia('(max-width: 940px)'), oneMonth = useMedia('(max-width: 760px)'), box = useDismiss(open !== null && !narrow, () => setOpen(null));
  useEffect(() => { if (hotel) document.title = `${hotel.name}, ${hotel.city} | bobo`; }, [hotel]);
  useEffect(() => { setDates({ from: stay.from, to: stay.to }); }, [url]);
  if (failed) return <main id="isi"><Failed retry={retry} /></main>;
  if (hotel === undefined) return <main id="isi"><Loading text="Memuat hotel…" /></main>;
  if (!hotel) return <NotFound />;

  const wanted = query.get('harga') ?? '', best = hotel.offers.find((o) => o.ratePlanId === wanted && !o.problem) ?? hotel.best;
  const set = (s: Partial<Stay>, rate = wanted) => go(`${path}${stayQuery({ ...stay, ...s }, { harga: rate })}`, { replace: true, keepScroll: true });
  const pickDates = (d: { from: string; to: string }) => { setDates(d); if (d.to) set(d); };
  const clearDates = () => { setDates({ from: '', to: '' }); set({ from: '', to: '' }); };
  const calendar = <Calendar stay={{ ...stay, ...dates }} months={oneMonth ? 1 : 2} onChange={pickDates} />;
  const openDates = () => { if (narrow) setSheet('dates'); else setOpen('dates'); };
  const share = () => { navigator.share({ title: hotel.name, url: location.href }).catch(() => {}); };
  const book = () => { if (!best || !fresh) return; if (stay.from) go(`/pesan/${slug}${stayQuery(stay, { harga: best.ratePlanId })}`); else openDates(); };
  const price = !fresh ? <span role="status">Menghitung harga…</span> : !best ? <b>Tidak tersedia</b> : best.total !== null ? <><small>Total {best.nights.length} malam</small><b>{rupiah(best.total)}</b></> : <><small>Mulai, per malam</small><b>{rupiah(best.nightly)}</b></>;
  const pay = <div className="pay"><div>{price}</div><button type="button" className="btn cream" disabled={!best || !fresh} onClick={book}>{stay.from ? 'Pesan' : 'Pilih tanggal'}<Icon name="arrow" size={18} /></button></div>;
  const own = hotel.photos.filter((p) => !p.roomTypeId), photos = [...own, ...hotel.photos.filter((p) => p.roomTypeId)];
  const shown = photos.length >= 5 ? 5 : photos.length >= 3 ? 3 : 1, roomName = (id: string | null) => hotel.rooms.find((r) => r.id === id)?.name ?? hotel.name;

  const main = (Object.keys(facilityText) as Facility[]).filter((f) => hotel.facilities.includes(f)), opened = hotel.rooms.find((r) => r.id === detail);
  return <main id="isi" tabIndex={-1} className="hotel">
    <div className={`gallery g${shown}`}><button type="button" onClick={() => setGallery(true)} aria-label="Lihat semua foto">{photos.slice(0, shown).map((p, i) => <img key={p.url} src={i ? `${p.url}?size=thumb` : p.url} alt="" />)}</button>{photos.length > 1 && <span className="btn all" aria-hidden="true"><Icon name="grid" size={16} />{photos.length} foto</span>}
      <div className="over-photo"><Link className="round" to={`/cari${stayQuery(stay)}`} aria-label="Kembali ke hasil pencarian"><Icon name="left" size={18} /></Link><Heart hotel={hotel} />{'share' in navigator && <button type="button" className="round" aria-label="Bagikan" onClick={share}><Icon name="share" size={18} /></button>}</div></div>
    <div className="title"><div><h1>{hotel.name}</h1><p className="where"><Icon name="pin" size={16} />{place(hotel)}</p></div><Heart hotel={hotel} text /></div>
    <div className="columns">
      <div className="info">
        <ul className="facilities">{main.map((f) => <li key={f}><Icon name={f} />{facilityText[f]}</li>)}<li><Icon name={hotel.category} />{categoryText[hotel.category]}</li></ul>
        {narrow && <section className="picks">{([['dates', 'calendar', 'Tanggal menginap', stay.from ? `${dateFull(stay.from)} – ${dateFull(stay.to)}` : 'Belum dipilih'], ['guests', 'user', 'Tamu dan kamar', guestText(stay)]] as const).map(([k, icon, label, value]) => <button type="button" key={k} onClick={() => setSheet(k)}><Icon name={icon} size={20} /><span><small>{label}</small><b>{value}</b></span><em>Ubah</em></button>)}</section>}
        <section><h2>{hotel.summary}</h2><p className="prose">{hotel.description}</p></section>
        <section id="kamar" aria-busy={!fresh} className={fresh ? '' : 'stale'}><h2>Pilih kamar</h2><p>{stay.from ? `Harga total ${dayMonth(stay.from)} – ${dayMonth(stay.to)}, ${guestText(stay)}.` : 'Harga per malam. Pilih tanggal untuk melihat harga total dan sisa kamar.'}</p>
          {hotel.rooms.map((r) => <Room key={r.id} hotel={hotel} room={r} stay={stay} chosen={best?.ratePlanId} onChoose={(id) => set({}, id)} onDetail={() => setDetail(r.id)} />)}</section>
        {!narrow && <section id="tanggal"><h2>{stay.from && dates.to ? `${dateFull(stay.from)} – ${dateFull(stay.to)}` : dates.from ? 'Pilih tanggal pulang' : 'Pilih tanggal datang'}</h2>{calendar}{dates.from && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}</section>}
        {total(hotel.facilityGroups) > 0 && <section><h2>Semua fasilitas hotel</h2><Groups groups={hotel.facilityGroups} /></section>}
        <section><h2>Aturan menginap</h2><dl className="rules"><div><dt>Datang mulai</dt><dd>{hotel.checkIn.replace(':', '.')}</dd></div><div><dt>Pulang paling lambat</dt><dd>{hotel.checkOut.replace(':', '.')}</dd></div><div><dt>Pembatalan</dt><dd>{cancelText(hotel.freeCancelDays, stay.from)}</dd></div></dl>{hotel.houseRules && <p className="prose">{hotel.houseRules}</p>}</section>
        <ul className="facts"><li><Icon name="wallet" />Bayar di hotel saat datang</li><li><Icon name="receipt" />Harga sudah termasuk pajak dan layanan</li><li><Icon name="calendar" />{hotel.freeCancelDays === null ? 'Tidak bisa dibatalkan lewat situs' : `Batal ${cancelText(hotel.freeCancelDays, stay.from).replace('Gratis', 'gratis')}`}</li></ul>
        <section><h2>Alamat</h2><p>{hotel.address}, {hotel.city}</p>{!DEMO && <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hotel.name}, ${hotel.address}, ${hotel.city}`)}`} target="_blank" rel="noreferrer">Buka di Google Maps</a></p>}</section>
      </div>
      {!narrow && <aside><div className="book" ref={box}><h2>{best && fresh ? offerName(hotel, best) : 'Pesanan Anda'}</h2>
        <div className="pickers"><button type="button" aria-expanded={open === 'dates'} onClick={() => setOpen(open === 'dates' ? null : 'dates')}><span><b>Datang</b>{dates.from ? dateFull(dates.from) : 'Pilih tanggal'}</span><span><b>Pulang</b>{dates.to ? dateFull(dates.to) : 'Pilih tanggal'}</span></button><button type="button" aria-expanded={open === 'guests'} onClick={() => setOpen(open === 'guests' ? null : 'guests')}><span><b>Tamu</b>{guestText(stay)}</span></button></div>
        {open && <div className={`drop ${open}`} key={open} ref={showAll}>{open === 'dates' ? calendar : <Guests stay={stay} onChange={set} />}<div className="drop-foot">{open === 'dates' && <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button>}<button type="button" className="btn dark" onClick={() => setOpen(null)}>Selesai</button></div></div>}
        {best && fresh && stay.from && <Breakdown offer={best} total={false} />}{pay}</div></aside>}
    </div>
    {narrow && <div className="book-bar">{pay}</div>}
    {sheet && <Sheet title={sheet === 'dates' ? 'Tanggal menginap' : 'Tamu dan kamar'} onClose={() => { setSheet(null); setDates({ from: stay.from, to: stay.to }); }} foot={<>{sheet === 'dates' ? <button type="button" className="text" onClick={clearDates}>Hapus tanggal</button> : <span />}<button type="button" className="btn moon" disabled={sheet === 'dates' && Boolean(dates.from && !dates.to)} onClick={() => setSheet(null)}>{sheet === 'dates' && dates.from && !dates.to ? 'Pilih tanggal pulang' : 'Selesai'}</button></>}><section>{sheet === 'dates' ? calendar : <Guests stay={stay} onChange={set} />}</section></Sheet>}
    {opened && <Sheet title={opened.name} onClose={() => setDetail(null)}><div className="shots">{hotel.photos.filter((p) => p.roomTypeId === opened.id).map((p, i) => <img key={p.url} src={p.url} alt={`Foto ${opened.name} ${i + 1}`} loading="lazy" />)}</div>{opened.description && <p>{opened.description}</p>}<Groups groups={opened.facilityGroups} /></Sheet>}
    {gallery && <Sheet title={hotel.name} onClose={() => setGallery(false)}><div className="shots">{photos.map((p) => <figure key={p.url}><img src={p.url} alt={`Foto ${roomName(p.roomTypeId)}`} loading="lazy" />{p.roomTypeId && <figcaption>{roomName(p.roomTypeId)}</figcaption>}</figure>)}</div></Sheet>}
  </main>;
}
