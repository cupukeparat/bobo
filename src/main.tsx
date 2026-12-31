import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import hero from './beranda.webp';
import { BookingPage, BookingsPage } from './booking.tsx';
import { CheckoutPage } from './checkout.tsx';
import { HotelPage, NotFound } from './hotel.tsx';
import { Icon } from './icons.tsx';
import { FavoritesPage, ListPage } from './list.tsx';
import { useLoad } from './load.tsx';
import { DEMO, demo } from './mode.ts';
import { Link, useUrl } from './router.tsx';
import './style.css';

const HOTEL_SITE = 'https://hotelku.bobohost.id';

type Credit = { author: string; title: string; url: string; image: string };
const heroCredit: Credit = { author: 'EscapadaRural', title: 'Heretat de Guardia', url: 'https://www.flickr.com/photos/escapadarural/8568069675', image: hero };
function CreditsPage() {
  const { data = [] } = useLoad<Credit[]>(() => demo ? demo().then((d) => d.demoCredits) : Promise.resolve([]), 'foto');
  useEffect(() => { document.title = 'Kredit foto | bobo'; }, []);
  return <main id="isi" tabIndex={-1}><div className="result-head"><h1>Kredit foto</h1><p>Foto ilustrasi berikut berlisensi <a href="https://creativecommons.org/licenses/by/2.0/deed.id" target="_blank" rel="noreferrer">CC BY 2.0</a>. Ukurannya kami ubah dan sebagian terpotong di layar. Tempat di foto tidak bekerja sama dengan bobo.</p></div>
    <ul className="credits">{[heroCredit, ...data].map((c) => <li key={c.url}><img src={c.image} alt="" loading="lazy" /><a href={c.url} target="_blank" rel="noreferrer">{c.title}</a><small>oleh {c.author}</small></li>)}</ul></main>;
}

function Page({ path }: { path: string }) {
  const [, kind, slug, more] = path.split('/');
  if (path === '/' || path === '/cari') return <ListPage key={path} home={path === '/'} />;
  if (path === '/favorit') return <FavoritesPage />;
  if (path === '/kredit-foto') return <CreditsPage />;
  if (path === '/pesanan') return <BookingsPage />;
  if (slug && !more && kind === 'pesanan') return <BookingPage key={slug} token={slug} />;
  if (slug && !more && kind === 'hotel') return <HotelPage key={slug} slug={slug} />;
  if (slug && !more && kind === 'pesan') return <CheckoutPage key={slug} slug={slug} />;
  return <NotFound />;
}
function App() {
  const { path } = useUrl(), here = (p: string) => (path === p ? 'page' as const : undefined), booking = path.startsWith('/hotel/') || path.startsWith('/pesan/');
  return <>
    <a className="skip" href="#isi">Langsung ke isi</a>
    {DEMO && <p className="demo">Contoh tampilan. Hotel, foto, harga, dan sisa kamar di sini belum sungguhan.</p>}
    <header className={path === '/' ? 'top over' : path.startsWith('/hotel/') ? 'top wide-only' : 'top'}><Link className="logo" to="/"><img src="/logo.webp" alt="bobo, beranda" width="297" height="320" /></Link><nav aria-label="Utama"><Link to="/" aria-current={here('/')}>Beranda</Link><Link to="/cari" aria-current={here('/cari')}>Cari hotel</Link><Link to="/favorit" aria-current={here('/favorit')}>Favorit</Link><Link to="/pesanan" aria-current={here('/pesanan')}>Pesanan saya</Link></nav><a className="owner" href={HOTEL_SITE} target="_blank" rel="noreferrer">Untuk pemilik hotel</a></header>
    <Page path={path} />
    <footer className="foot"><div><img className="foot-logo" src="/logo.webp" alt="bobo" width="297" height="320" /><p>Pesan kamar langsung ke hotel yang memakai sistem Bobohost.</p></div><nav aria-label="Bawah"><Link to="/cari">Cari hotel</Link><Link to="/pesanan">Pesanan saya</Link><Link to="/kredit-foto">Kredit foto</Link><a href={HOTEL_SITE} target="_blank" rel="noreferrer">Untuk pemilik hotel</a></nav></footer>
    {!booking && <nav className="tabbar" aria-label="Menu bawah"><Link to="/" aria-current={here('/')}><Icon name="home" />Beranda</Link><Link to="/cari" aria-current={here('/cari')}><Icon name="search" />Cari</Link><Link to="/favorit" aria-current={here('/favorit')}><Icon name="heart" />Favorit</Link><Link to="/pesanan" aria-current={here('/pesanan')}><Icon name="bag" />Pesanan</Link></nav>}
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
