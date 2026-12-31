import { useEffect, useRef, useState, type ReactNode } from 'react';
import { addDays, dateFull, dateLong, dayMonth, monthName, nights, today, weekday } from './format.ts';
import { Icon } from './icons.tsx';
import { go } from './router.tsx';
import { emptyStay, guestText, MAX_ADULTS, MAX_CHILDREN, MAX_NIGHTS, MAX_ROOMS, stayQuery, type Stay } from './stay.ts';

const HORIZON = 12; // bulan ke depan yang bisa dipilih
const addMonth = (first: string, n: number) => { const [y, m] = first.split('-').map(Number) as [number, number]; return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10); };

export function Calendar({ stay, months = 2, onChange }: { stay: Stay; months?: number; onChange: (dates: { from: string; to: string }) => void }) {
  const now = today(), start = `${now.slice(0, 7)}-01`;
  const [first, setFirst] = useState(stay.from ? `${stay.from.slice(0, 7)}-01` : start);
  const [hover, setHover] = useState('');
  const picking = Boolean(stay.from && !stay.to), end = stay.to || (picking && hover > stay.from ? hover : '');
  const pick = (d: string) => onChange(picking && d > stay.from && nights(stay.from, d) <= MAX_NIGHTS ? { from: stay.from, to: d } : { from: d, to: '' });
  return <div className="calendar" onMouseLeave={() => setHover('')}>
    <button type="button" className="round prev" aria-label="Bulan sebelumnya" disabled={first <= start} onClick={() => setFirst(addMonth(first, -1))}><Icon name="left" size={18} /></button>
    <button type="button" className="round next" aria-label="Bulan berikutnya" disabled={addMonth(first, months) > addMonth(start, HORIZON)} onClick={() => setFirst(addMonth(first, 1))}><Icon name="right" size={18} /></button>
    <div className="months">{Array.from({ length: months }, (_, i) => addMonth(first, i)).map((m) => <div key={m} className="month">
      <h3 aria-live="polite">{monthName(m)}</h3>
      <div className="days">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <small key={d} aria-hidden="true">{d}</small>)}
        {Array.from({ length: nights(m, addMonth(m, 1)) }, (_, i) => addDays(m, i)).map((d, i) => {
          const edge = d === stay.from ? 'start' : d === end ? 'end' : '';
          return <button type="button" key={d} disabled={d < now} aria-label={dateLong(d)} aria-pressed={d === stay.from || d === stay.to} style={i ? undefined : { gridColumnStart: ((weekday(d) + 6) % 7) + 1 }}
            className={[edge, end && d > stay.from && d < end && 'between', end && edge && 'joined'].filter(Boolean).join(' ')} onMouseEnter={() => setHover(d)} onFocus={() => setHover(d)} onClick={() => pick(d)}><span>{Number(d.slice(8))}</span></button>;
        })}</div>
    </div>)}</div>
  </div>;
}

function Counter({ label, hint, value, min, max, onChange }: { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return <div className="counter" role="group" aria-label={label}><div><b>{label}</b>{hint && <small>{hint}</small>}</div>
    <button type="button" className="round" aria-label={`Kurangi ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button><output aria-live="polite">{value}</output>
    <button type="button" className="round" aria-label={`Tambah ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button></div>;
}
export function Guests({ stay, onChange }: { stay: Stay; onChange: (s: Partial<Stay>) => void }) {
  return <div className="guests">
    <Counter label="Dewasa" value={stay.adults} min={1} max={MAX_ADULTS} onChange={(adults) => onChange({ adults, rooms: Math.min(stay.rooms, adults) })} />
    <Counter label="Anak" hint="Batas umur mengikuti aturan hotel" value={stay.children} min={0} max={MAX_CHILDREN} onChange={(children) => onChange({ children })} />
    <Counter label="Kamar" value={stay.rooms} min={1} max={Math.min(MAX_ROOMS, stay.adults)} onChange={(rooms) => onChange({ rooms })} />
  </div>;
}

function Cities({ cities, value, onPick }: { cities: string[]; value: string; onPick: (city: string) => void }) {
  return <ul className="cities">{['', ...cities].map((c) => <li key={c}><button type="button" aria-pressed={c === value} onClick={() => onPick(c)}>{c || 'Semua tujuan'}{c === value && <Icon name="check" size={18} />}</button></li>)}</ul>;
}

export function useMedia(query: string) {
  const [match, set] = useState(() => matchMedia(query).matches);
  useEffect(() => { const m = matchMedia(query), f = () => set(m.matches); f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [query]);
  return match;
}
/** Panel yang menutup dengan Escape atau klik di luar, lalu mengembalikan fokus ke tombol pembukanya. */
export function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); opener?.focus(); } };
    addEventListener('pointerdown', down); addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', down); removeEventListener('keydown', key); };
  });
  return ref;
}
export function Sheet({ title, onClose, children, foot }: { title: string; onClose: () => void; children: ReactNode; foot?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; d.showModal(); document.documentElement.classList.add('locked'); return () => { document.documentElement.classList.remove('locked'); d.close(); }; }, []);
  return <dialog ref={ref} className="sheet" aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
    <div className="sheet-in"><header><button type="button" className="round" aria-label="Tutup" onClick={onClose}><Icon name="close" size={18} /></button><h2>{title}</h2></header><div className="sheet-body">{children}</div>{foot && <footer>{foot}</footer>}</div>
  </dialog>;
}

type Part = 'city' | 'dates' | 'guests';
export function SearchBar({ stay: initial, cities, tiles = false }: { stay: Stay; cities: string[]; tiles?: boolean }) {
  const [stay, setStay] = useState(initial), [part, setPart] = useState<Part | null>(null), [sheet, setSheet] = useState<Part | 'all' | null>(null);
  const narrow = useMedia('(max-width: 760px)');
  const ref = useDismiss(part !== null, () => setPart(null));
  const change = (s: Partial<Stay>) => setStay((old) => ({ ...old, ...s }));
  const submit = () => {
    // Tanggal datang tanpa tanggal pulang belum bisa dicari; minta dilengkapi, jangan dibuang diam-diam.
    if (stay.from && !stay.to) { if (narrow) setSheet('dates'); else setPart('dates'); return; }
    setPart(null); setSheet(null); go(`/cari${stayQuery(stay)}`);
  };
  const dates = stay.from ? `${dayMonth(stay.from)} – ${stay.to ? dayMonth(stay.to) : 'pilih pulang'}` : '';
  if (narrow) return <>
    {tiles ? <div className="tiles">
      <button type="button" className="tile-city" onClick={() => setSheet('city')}><Icon name="pin" size={20} /><span><small>Tujuan</small><b>{stay.city || 'Semua tujuan'}</b></span></button>
      <button type="button" onClick={() => setSheet('dates')}><Icon name="calendar" size={20} /><b>Tanggal</b><small>{dates || 'Pilih tanggal'}</small></button>
      <button type="button" onClick={() => setSheet('guests')}><Icon name="user" size={20} /><b>Tamu</b><small>{guestText(stay)}</small></button>
      <button type="button" className="tile-go" onClick={submit}><Icon name="search" size={24} />Cari</button>
    </div> : <button type="button" className="search-mini" onClick={() => setSheet('all')}><Icon name="search" size={20} /><span><b>{stay.city || 'Mau menginap di mana?'}</b><small>{dates || 'Pilih tanggal'} · {guestText(stay)}</small></span></button>}
    {sheet && <Sheet title="Cari kamar" onClose={() => setSheet(null)} foot={<><button type="button" className="text" onClick={() => change(sheet === 'all' ? emptyStay : sheet === 'dates' ? { from: '', to: '' } : sheet === 'guests' ? { adults: emptyStay.adults, children: emptyStay.children, rooms: emptyStay.rooms } : { city: '' })}>{sheet === 'all' ? 'Hapus semua' : 'Hapus pilihan'}</button><button type="button" className="btn moon" disabled={Boolean(stay.from && !stay.to)} onClick={sheet === 'all' ? submit : () => setSheet(null)}>{stay.from && !stay.to ? 'Pilih tanggal pulang' : sheet === 'all' ? 'Cari' : 'Selesai'}</button></>}>
      {(sheet === 'all' || sheet === 'city') && <section><h3>Tujuan</h3><Cities cities={cities} value={stay.city} onPick={(city) => { change({ city }); if (sheet === 'city') setSheet(null); }} /></section>}
      {(sheet === 'all' || sheet === 'dates') && <section><h3>Tanggal{dates && <small>{dates}</small>}</h3><Calendar stay={stay} months={1} onChange={change} /></section>}
      {(sheet === 'all' || sheet === 'guests') && <section><h3>Tamu dan kamar</h3><Guests stay={stay} onChange={change} /></section>}
    </Sheet>}
  </>;
  const seg = (p: Part, label: string, value: string, empty: string) => <button type="button" className="seg" aria-expanded={part === p} onClick={() => setPart(part === p ? null : p)}><b>{label}</b><span className={value ? '' : 'dim'}>{value || empty}</span></button>;
  return <div className={part ? 'search open' : 'search'} ref={ref}>
    {seg('city', 'Tujuan', stay.city, 'Semua tujuan')}
    {seg('dates', 'Datang', stay.from && dateFull(stay.from), 'Pilih tanggal')}
    {seg('dates', 'Pulang', stay.to && dateFull(stay.to), 'Pilih tanggal')}
    {seg('guests', 'Tamu', guestText(stay), '')}
    <button type="button" className="btn moon go" onClick={submit}><Icon name="search" size={20} />Cari</button>
    {part && <div className={`panel ${part}`}>
      {part === 'city' && <Cities cities={cities} value={stay.city} onPick={(city) => { change({ city }); setPart('dates'); }} />}
      {part === 'dates' && <><Calendar stay={stay} onChange={(d) => { change(d); if (d.to) setPart('guests'); }} />{stay.from && !stay.to && <p className="hint">Sekarang pilih tanggal pulang.</p>}</>}
      {part === 'guests' && <Guests stay={stay} onChange={change} />}
    </div>}
  </div>;
}
