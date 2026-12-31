import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CheckoutPage } from './checkout.tsx';
import { DEMO } from './data.ts';
import { HotelPage, NotFound } from './hotel.tsx';
import { Icon } from './icons.tsx';
import { FavoritesPage, ListPage } from './list.tsx';
import { Link, useUrl } from './router.tsx';
import './style.css';

const HOTEL_SITE = 'https://hotelku.bobohost.id';

function Page({ path }: { path: string }) {
  const [, kind, slug, more] = path.split('/');
  if (path === '/' || path === '/cari') return <ListPage key={path} home={path === '/'} />;
  if (path === '/favorit') return <FavoritesPage />;
  if (slug && !more && kind === 'hotel') return <HotelPage key={slug} slug={slug} />;
  if (slug && !more && kind === 'pesan') return <CheckoutPage key={slug} slug={slug} />;
  return <NotFound />;
}
function App() {
  const { path } = useUrl(), here = (p: string) => (path === p ? 'page' as const : undefined), booking = path.startsWith('/hotel/') || path.startsWith('/pesan/');
  return <>
    <a className="skip" href="#isi">Langsung ke isi</a>
    {DEMO && <p className="demo">Contoh tampilan. Hotel, harga, dan sisa kamar di sini belum sungguhan.</p>}
    <header className="top"><Link className="logo" to="/"><img src="/logo.webp" alt="bobo, beranda" width="297" height="320" /></Link><nav aria-label="Utama"><Link to="/" aria-current={here('/')}>Cari hotel</Link><Link to="/favorit" aria-current={here('/favorit')}>Favorit</Link></nav><a className="owner" href={HOTEL_SITE} target="_blank" rel="noreferrer">Untuk pemilik hotel</a></header>
    <Page path={path} />
    <footer className="foot"><div><img className="foot-logo" src="/logo.webp" alt="bobo" width="297" height="320" /><p>Pesan kamar langsung ke hotel yang memakai sistem Bobohost.</p></div><nav aria-label="Bawah"><Link to="/">Cari hotel</Link><Link to="/favorit">Favorit</Link><a href={HOTEL_SITE} target="_blank" rel="noreferrer">Untuk pemilik hotel</a></nav></footer>
    {!booking && <nav className="tabbar" aria-label="Menu bawah"><Link to="/" aria-current={path === '/' || path === '/cari' ? 'page' : undefined}><Icon name="search" />Cari</Link><Link to="/favorit" aria-current={here('/favorit')}><Icon name="heart" />Favorit</Link></nav>}
  </>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
