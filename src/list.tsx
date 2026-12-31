import { useEffect, useRef, useState } from 'react';
import { categoryText, facilityText, search, type Category, type Facility, type Hit } from './data.ts';
import { toggleFavorite, useFavorites } from './favorites.ts';
import { dayMonth, nights, rupiah } from './format.ts';
import { Icon } from './icons.tsx';
import { Link, useUrl } from './router.tsx';
import { Failed, Loading, useLoad } from './load.tsx';
import { SearchBar, Sheet } from './search.tsx';
import { guestText, readStay, stayQuery, type Stay } from './stay.ts';

export const place = (h: { area: string | null; city: string }) => [h.area, h.city].filter(Boolean).join(', ');

export function Heart({ hotel, text = false }: { hotel: { slug: string; name: string }; text?: boolean }) {
  const on = useFavorites().includes(hotel.slug);
  return <button type="button" className={text ? 'text heart-text' : 'heart'} aria-pressed={on} aria-label={text ? undefined : `Simpan ${hotel.name}`} onClick={() => toggleFavorite(hotel.slug)}><Icon name="heart" size={text ? 18 : 26} />{text && (on ? 'Tersimpan' : 'Simpan')}</button>;
}

function Card({ hit: hotel, stay }: { hit: Hit; stay: Stay }) {
  const { photos, best } = hotel, track = useRef<HTMLDivElement>(null), [at, setAt] = useState(0), [seen, setSeen] = useState(1);
  const show = (i: number) => { setAt(i); setSeen((n) => Math.max(n, i + 2)); };
  const move = (i: number) => { show(i); track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' }); };
  const count = stay.from ? nights(stay.from, stay.to) : 0;
  return <article className={best ? 'card' : 'card full'}>
    <div className="photo">
      <div className="track" ref={track} onScroll={(e) => { const i = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); if (i !== at) show(i); }}>{photos.map((p, i) => <div key={p}>{i < seen && <img src={`${p}?size=thumb`} alt={i ? '' : `Foto ${hotel.name}`} loading="lazy" />}</div>)}</div>
      <Heart hotel={hotel} />
      {at > 0 && <button type="button" className="round arrow prev" aria-label="Gambar sebelumnya" onClick={() => move(at - 1)}><Icon name="left" size={16} /></button>}
      {at < photos.length - 1 && <button type="button" className="round arrow next" aria-label="Gambar berikutnya" onClick={() => move(at + 1)}><Icon name="right" size={16} /></button>}
      {photos.length > 1 && <div className="dots" aria-hidden="true">{photos.map((p, i) => <i key={p} className={i === at ? 'on' : ''} />)}</div>}
    </div>
    <h3><Link to={`/hotel/${hotel.slug}${stayQuery({ ...stay, city: '' })}`}>{hotel.name}</Link></h3>
    <p>{place(hotel)}</p><p>{hotel.summary}</p>
    <p className="price">{!best ? 'Tidak tersedia untuk pilihan ini' : best.total !== null ? <><b>{rupiah(best.total)}</b> untuk {count} malam</> : <>Mulai <b>{rupiah(best.nightly)}</b> per malam</>}</p>
  </article>;
}
export const Cards = ({ hits, stay }: { hits: Hit[]; stay: Stay }) => <div className="cards">{hits.map((h) => <Card key={h.slug} hit={h} stay={stay} />)}</div>;

type Sort = 'saran' | 'murah' | 'mahal';
type Filter = { max: number; facilities: Facility[]; sort: Sort };
const noFilter: Filter = { max: 0, facilities: [], sort: 'saran' };
const night = (h: Hit) => h.best?.nightly ?? Infinity;

export function ListPage({ home }: { home: boolean }) {
  const { url, query } = useUrl(), stay = home ? readStay(new URLSearchParams()) : readStay(query);
  const { data, fresh, failed, retry } = useLoad(() => search(stay), url);
  const [category, setCategory] = useState<Category | ''>(''), [filter, setFilter] = useState(noFilter), [draft, setDraft] = useState<Filter | null>(null);
  useEffect(() => { document.title = home ? 'Bobo, pesan kamar hotel' : `Kamar di ${stay.city || 'semua tujuan'} | Bobo`; }, [home, stay.city]);
  const apply = (f: Filter) => {
    const list = (data?.hotels ?? []).filter((h) => (!category || h.category === category) && f.facilities.every((x) => h.facilities.includes(x)) && (!f.max || night(h) <= f.max));
    // Hotel yang penuh tetap terlihat, tetapi selalu di akhir.
    return list.sort((a, b) => Number(!a.best) - Number(!b.best) || (f.sort === 'saran' || !a.best ? 0 : (night(a) - night(b)) * (f.sort === 'murah' ? 1 : -1)));
  };
  const hits = apply(filter), active = Number(filter.max > 0) + filter.facilities.length + Number(filter.sort !== 'saran');
  const reset = () => { setCategory(''); setFilter(noFilter); };
  return <>
    <div className="search-band">{home && <h1>Pesan kamar langsung ke hotelnya</h1>}<SearchBar key={url} stay={stay} cities={data?.cities ?? []} /></div>
    <div className="rail"><div className="cats" role="group" aria-label="Jenis tempat">{(['', ...Object.keys(categoryText)] as (Category | '')[]).map((c) => <button type="button" key={c} aria-pressed={c === category} onClick={() => setCategory(c)}><Icon name={c || 'semua'} /><span>{c ? categoryText[c] : 'Semua'}</span></button>)}</div>
      <button type="button" className="btn filter" onClick={() => setDraft(filter)}><Icon name="filter" size={18} />Saring{active > 0 && <i>{active}</i>}</button></div>
    <main id="isi" tabIndex={-1}>
      {!home && data && fresh && <div className="result-head"><h1>{hits.filter((h) => h.best).length} hotel tersedia {stay.city ? `di ${stay.city}` : 'di semua tujuan'}</h1><p>{stay.from ? `${dayMonth(stay.from)} – ${dayMonth(stay.to)}, ` : 'Pilih tanggal untuk melihat harga total. '}{guestText(stay)}. Harga sudah termasuk pajak dan layanan.</p></div>}
      {failed ? <Failed retry={retry} /> : !data || !fresh ? <Loading text="Memuat hotel…" /> : hits.length ? <Cards hits={hits} stay={stay} /> : !data.cities.length ? <div className="empty opening"><img src="/joglo.svg" alt="" /><h2>Hotel pertama segera hadir</h2><p>Belum ada hotel yang membuka penjualan di sini. Punya hotel? Aktifkan dari Hotelku.</p></div> : <div className="empty"><h2>Belum ada yang cocok</h2><p>Coba longgarkan saringan atau pilih tujuan lain.</p><button type="button" className="btn" onClick={reset}>Hapus saringan</button></div>}
    </main>
    {draft && <Sheet title="Saring dan urutkan" onClose={() => setDraft(null)} foot={<><button type="button" className="text" onClick={() => setDraft(noFilter)}>Hapus semua</button><button type="button" className="btn dark" onClick={() => { setFilter(draft); setDraft(null); }}>Tampilkan {apply(draft).length} hotel</button></>}>
      <section><h3>Urutkan</h3><div className="chips">{([['saran', 'Saran'], ['murah', 'Harga terendah'], ['mahal', 'Harga tertinggi']] as const).map(([v, t]) => <button type="button" key={v} aria-pressed={draft.sort === v} onClick={() => setDraft({ ...draft, sort: v })}>{t}</button>)}</div></section>
      <section><h3>Harga paling tinggi per malam</h3><div className="chips">{[0, 400_000, 600_000, 800_000, 1_000_000].map((v) => <button type="button" key={v} aria-pressed={draft.max === v} onClick={() => setDraft({ ...draft, max: v })}>{v ? rupiah(v) : 'Berapa saja'}</button>)}</div></section>
      <section><h3>Fasilitas</h3><div className="chips">{(Object.keys(facilityText) as Facility[]).map((f) => <button type="button" key={f} aria-pressed={draft.facilities.includes(f)} onClick={() => setDraft({ ...draft, facilities: draft.facilities.includes(f) ? draft.facilities.filter((x) => x !== f) : [...draft.facilities, f] })}><Icon name={f} size={18} />{facilityText[f]}</button>)}</div></section>
    </Sheet>}
  </>;
}

export function FavoritesPage() {
  const slugs = useFavorites(), stay = readStay(new URLSearchParams()), { data, failed, retry } = useLoad(() => search(stay), 'favorit');
  useEffect(() => { document.title = 'Favorit | Bobo'; }, []);
  const hits = data?.hotels.filter((h) => slugs.includes(h.slug));
  return <main id="isi" tabIndex={-1}><div className="result-head"><h1>Favorit</h1><p>Disimpan di perangkat ini saja.</p></div>
    {failed ? <Failed retry={retry} /> : !hits ? <Loading text="Memuat hotel…" /> : hits.length ? <Cards hits={hits} stay={stay} /> : <div className="empty"><h2>Belum ada hotel tersimpan</h2><p>Tekan tanda hati di gambar hotel untuk menyimpannya di sini.</p><Link className="btn dark" to="/">Cari hotel</Link></div>}
  </main>;
}
