// Gambar pengganti foto selama hotel belum mengunggah fotonya sendiri. Semuanya digambar di sini, tanpa berkas dari luar.
import { useId } from 'react';

type Sky = 'pagi' | 'siang' | 'senja' | 'malam';
type View = 'gunung' | 'laut' | 'sawah' | 'kota';
type Building = 'hotel' | 'vila' | 'joglo' | 'losmen';
export type Look = { sky: Sky; view: View; building: Building; wall: string; accent: string };
export type Shot = 'luar' | 'kamar' | 'kolam' | 'sarapan' | 'mandi';
export const shotText: Record<Shot, string> = { luar: 'Bangunan', kamar: 'Kamar tidur', kolam: 'Area luar', sarapan: 'Sarapan', mandi: 'Kamar mandi' };

const skies: Record<Sky, { top: string; low: string; sun: string; far: string; near: string; lit: string }> = {
  pagi: { top: '#9ccbe0', low: '#fbe3c0', sun: '#fff3cf', far: '#a9c3c9', near: '#6f9a92', lit: '#cfe3e6' },
  siang: { top: '#5fb2dc', low: '#d6eef5', sun: '#fffbe6', far: '#8fb9c9', near: '#5b9384', lit: '#bfdde6' },
  senja: { top: '#5a5fa0', low: '#ffb27a', sun: '#ffe2a0', far: '#a77a98', near: '#5f5278', lit: '#ffd98f' },
  malam: { top: '#101a3a', low: '#41528c', sun: '#fbe9ae', far: '#35457a', near: '#212d58', lit: '#ffd873' },
};

function Backdrop({ look, id }: { look: Look; id: string }) {
  const s = skies[look.sky];
  return <>
    <rect width="400" height="400" fill={`url(#${id}s)`} />
    <circle cx="312" cy={look.sky === 'senja' ? 200 : 78} r="58" fill={s.sun} opacity=".22" />
    <circle cx="312" cy={look.sky === 'senja' ? 200 : 78} r="32" fill={s.sun} />
    {look.sky !== 'malam' && <g fill="#fff" opacity=".55"><path d="M40 92c6-15 26-16 33-5 9-11 31-6 32 9 12 0 14 14 3 14H42c-14 0-15-17-2-18z" /><path d="M196 52c5-10 18-10 23-3 7-7 20-3 21 6 8 0 9 9 2 9h-45c-9 0-10-11-1-12z" /></g>}
    {look.view === 'gunung' && <><path d="M-10 270C60 220 80 130 118 128c30 0 50 90 110 120 40-50 60-84 88-82 32 2 60 70 100 84v90H-10z" fill={s.far} /><path d="M118 128c30 0 50 90 110 120-50-10-90-50-110-120z" fill={s.near} opacity=".35" /><path d="M-10 300c70-50 130-44 190-20 70 26 140-30 230-10v140H-10z" fill={s.near} /></>}
    {look.view === 'laut' && <><rect y="222" width="400" height="180" fill={`url(#${id}w)`} /><path d="M282 226h60M270 240h84M290 254h44M60 250h70M150 270h90" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5" /><path d="M-10 224c30-26 74-30 110-2z" fill={s.near} /></>}
    {look.view === 'sawah' && <><path d="M-10 250c90-60 160-20 230-40 70-20 120-10 190 10v190H-10z" fill={s.far} /><path d="M-10 262c120-30 250 10 420-22v170H-10z" fill="#93b55a" /><path d="M-10 290c130-34 270 14 420-20v140H-10z" fill="#7da24b" /><path d="M-10 322c140-30 280 14 420-16v104H-10z" fill="#648c3f" /><path d="M-10 262c120-30 250 10 420-22M-10 290c130-34 270 14 420-20M-10 322c140-30 280 14 420-16" fill="none" stroke="#d8e59a" strokeWidth="3" opacity=".7" /></>}
    {look.view === 'kota' && <><path d="M0 400V200h38v-40h40v60h26v-94h44v80h40v-50h34v70h30V130h46v80h34v-60h40v50h28v200z" fill={s.far} /><path d="M-5 400V262h50v-30h46v46h60v-60h40v50h70v-30h50v36h44v-54h50v180z" fill={s.near} /><g fill={s.lit} opacity={look.sky === 'siang' ? .4 : .9}>{[[14, 276], [60, 246], [74, 262], [166, 234], [178, 256], [276, 252], [290, 272], [362, 236], [380, 256], [118, 146], [262, 150], [276, 170]].map(([x, y]) => <rect key={`${x}`} x={x} y={y} width="7" height="9" />)}</g></>}
  </>;
}

const Plant = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
  <path d="M-4 0C-2-50-8-90 4-130l7 1C4-90 6-50 6 0z" fill="#7a5636" />
  <path d="M6-130c-40-26-70-10-80 20 26-16 50-20 80-20zM6-130c-20-44-56-40-74-24 30-2 52 6 74 24zM6-130c4-40 40-50 62-34-26 2-44 12-62 34zM6-130c36-18 66-2 74 28-24-18-46-26-74-28z" fill="#3f7a4d" /><path d="M6-130c-26 2-46 24-44 50 10-24 22-38 44-50zM6-130c24 6 40 26 36 52-8-24-18-38-36-52z" fill="#2c5f3d" />
</g>;
const Bush = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-50 0c-4-30 22-36 30-26 4-26 40-26 44-2 16-10 34 6 28 28z" fill="#3f7a4d" /><path d="M-50 0c10-14 40-8 50-14 20-10 40 0 52 14z" fill="#2c5f3d" /></g>;

function Outside({ look, id }: { look: Look; id: string }) {
  const lit = skies[look.sky].lit, w = look.wall, a = look.accent;
  const ground = look.view === 'laut' ? '#ecd6a6' : look.view === 'kota' ? '#9a9fae' : '#7f9f56';
  return <>
    <Backdrop look={look} id={id} />
    <path d="M-10 330c120-22 280-22 420 0v80H-10z" fill={ground} /><path d="M150 400c10-40 20-60 30-74h44c10 14 22 34 32 74z" fill="#fff" opacity=".45" />
    {look.building === 'hotel' && <><path d="M110 96h150v240H110z" fill={w} /><path d="M260 96l46 26v214h-46z" fill={a} /><path d="M102 86h166v14H102z" fill={a} />{[0, 1, 2, 3, 4].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={124 + c * 33} y={116 + r * 36} width="21" height="24" rx="2" fill={(r * 3 + c) % 4 === 1 ? '#5b6f8d' : lit} />))}{[0, 1, 2, 3, 4].map((r) => <path key={r} d={`M270 ${128 + r * 36}l26 10v20l-26-8z`} fill={lit} opacity=".75" />)}<path d="M160 298h50v38h-50z" fill="#39465f" /><path d="M150 288h70v10h-70z" fill={a} /></>}
    {look.building === 'vila' && <><path d="M92 226h216v110H92z" fill={w} /><path d="M248 226h60v110h-60z" fill="#000" opacity=".1" /><path d="M60 232L150 150h110l84 82z" fill={a} /><path d="M260 150l84 82h-60z" fill="#000" opacity=".2" /><path d="M112 246h118v84H112z" fill={lit} /><path d="M151 246v84M190 246v84" stroke="#6a4a30" strokeWidth="5" /><path d="M112 246h118v84H112z" fill="none" stroke="#6a4a30" strokeWidth="6" /><path d="M258 262h34v74h-34z" fill="#6a4a30" /><path d="M80 332h240v10H80z" fill="#b68c5e" /></>}
    {look.building === 'joglo' && <><path d="M96 250h208v86H96z" fill={w} /><path d="M96 250h208v18H96z" fill="#000" opacity=".16" /><path d="M150 150h100l24 54H126z" fill={a} /><path d="M126 204h148l66 50H60z" fill={a} /><path d="M126 204h148l8 8H118z" fill="#000" opacity=".25" /><path d="M200 150h50l24 54h-60zM214 204h60l66 50H226z" fill="#000" opacity=".14" /><path d="M146 146h108v7H146z" fill="#4b2a1c" /><path d="M168 268h64v68h-64z" fill="#5a3522" /><path d="M200 268v68" stroke="#e0b777" strokeWidth="3" />{[92, 134, 254, 296].map((x) => <path key={x} d={`M${x} 252h11v86h-11z`} fill="#6a4029" />)}<path d="M112 276h18v36h-18zM270 276h18v36h-18z" fill={lit} /><path d="M80 334h240v12H80z" fill="#c9b594" /></>}
    {look.building === 'losmen' && <><path d="M90 168h220v170H90z" fill={w} /><path d="M66 172l44-46h180l44 46z" fill={a} /><path d="M200 126h90l44 46H214z" fill="#000" opacity=".14" />{[108, 160, 212, 264].map((x) => <g key={x}><path d={`M${x} 188h30v44h-30z`} fill={lit} /><path d={`M${x + 15} 188v44`} stroke="#5a4634" strokeWidth="3" /></g>)}<path d="M84 238h232v10H84z" fill="#6a4a30" /><path d="M84 214h232" stroke="#6a4a30" strokeWidth="4" /><path d="M96 214v26M120 214v26M144 214v26M168 214v26M192 214v26M216 214v26M240 214v26M264 214v26M288 214v26M306 214v26" stroke="#6a4a30" strokeWidth="3" /><path d="M108 266h40v44h-40zM252 266h40v44h-40z" fill={lit} /><path d="M178 262h44v76h-44z" fill={a} /><path d="M90 248h220v10H90z" fill="#000" opacity=".14" /></>}
    {look.view === 'kota' ? <><Bush x={70} y={350} s={.8} /><Bush x={332} y={352} s={.9} /></> : <><Plant x={52} y={360} s={1.25} /><Bush x={94} y={362} s={.8} /><Bush x={346} y={364} s={1.1} /></>}
  </>;
}

function Bedroom({ look, id }: { look: Look; id: string }) {
  const a = look.accent;
  return <>
    <rect width="400" height="400" fill={look.wall} /><path d="M0 0h400v40H0z" fill="#000" opacity=".04" />
    <clipPath id={`${id}c`}><rect x="222" y="52" width="146" height="158" rx="4" /></clipPath>
    <g clipPath={`url(#${id}c)`}><g transform="translate(200 28) scale(.48)"><Backdrop look={look} id={id} /></g></g>
    <path d="M222 52h146v158H222zM295 52v158" fill="none" stroke="#7a5636" strokeWidth="7" />
    <path d="M202 40h30c4 60-2 130-10 190h-24c8-60 8-130 4-190zM358 40h28c-2 60 0 130 8 190h-26c-8-60-12-130-10-190z" fill="#fff" opacity=".85" /><path d="M194 36h200v7H194z" fill="#7a5636" />
    <path d="M0 300h400v100H0z" fill="#c79a6a" /><path d="M0 300h400v8H0z" fill="#000" opacity=".16" /><path d="M0 336h400M0 368h400" stroke="#a97d50" strokeWidth="2" />
    <ellipse cx="170" cy="372" rx="190" ry="24" fill="#f4ead8" />
    <path d="M44 74h66v82H44z" fill="#fff" /><path d="M52 82h50v66H52z" fill={a} opacity=".25" /><circle cx="86" cy="104" r="11" fill={a} /><path d="M52 148c10-26 24-20 32-10 6-8 14-6 18 0v10z" fill={a} />
    <path d="M24 188c0-12 6-18 18-18h176c12 0 18 6 18 18v120H24z" fill={a} /><path d="M77 170v80M130 170v80M183 170v80" stroke="#000" opacity=".16" strokeWidth="3" />
    <path d="M30 250h200l16 92H18z" fill="#fff" /><path d="M20 326l-4 34h232l-4-34z" fill="#e4ddd0" /><path d="M24 296h214l9 48H16z" fill={a} opacity=".9" /><path d="M24 296h214l2 9H22z" fill="#fff" opacity=".35" />
    <rect x="44" y="222" width="78" height="42" rx="15" fill="#fff" /><rect x="138" y="222" width="78" height="42" rx="15" fill="#fff" /><path d="M46 250c20 12 54 12 74 0-2 10-8 14-16 14H60c-8 0-13-6-14-14zM140 250c20 12 54 12 74 0-2 10-8 14-16 14h-44c-8 0-13-6-14-14z" fill="#d9d2c4" /><rect x="96" y="238" width="68" height="32" rx="12" fill="#f7c948" />
    <circle cx="282" cy="236" r="62" fill="#ffe9a8" opacity=".3" /><path d="M264 250l8-34h22l8 34z" fill="#fff1c4" /><path d="M280 250h6v26h-6z" fill="#7a5636" /><path d="M252 276h64v66h-64z" fill="#8f6440" /><path d="M252 306h64" stroke="#6a4a30" strokeWidth="3" /><circle cx="284" cy="292" r="3" fill="#f7c948" /><circle cx="284" cy="322" r="3" fill="#f7c948" />
    <path d="M344 318h36l-5 44h-26z" fill="#fff" /><path d="M362 320c-30-20-30-56-20-70 12 16 18 40 20 70zM362 320c-4-40 4-74 20-86 8 26-2 60-20 86zM362 320c8-24 22-36 38-38-2 18-16 32-38 38z" fill="#3f7a4d" />
  </>;
}

function Pool({ look, id }: { look: Look; id: string }) {
  const a = look.accent;
  return <>
    <Backdrop look={look} id={id} />
    <path d="M0 272h400v128H0z" fill="#e6d8c0" /><path d="M96 286h228l64 84H8z" fill="#fff" /><path d="M106 292h208l54 70H26z" fill="#38a5b8" /><path d="M106 292h208l8 10H98z" fill="#1f7f8c" /><path d="M120 322h54M210 316h60M84 344h70M200 346h90" stroke="#d6f4f5" strokeWidth="4" strokeLinecap="round" opacity=".8" />
    <Plant x={26} y={300} s={1.2} /><Bush x={86} y={288} s={.8} /><Bush x={352} y={288} s={.9} />
    <path d="M280 156h5v128h-5z" fill="#6a4a30" /><path d="M212 196c10-40 40-58 71-60 31 2 61 20 71 60z" fill={a} /><path d="M283 136c31 2 61 20 71 60h-44c-2-30-12-50-27-60z" fill="#000" opacity=".16" /><path d="M256 196c2-30 12-50 27-60 15 10 25 30 27 60z" fill="#fff" opacity=".8" />
    <path d="M222 262l58-2 26-30 8 5-26 38h-66z" fill="#fff" /><path d="M228 272v14M284 272v14" stroke="#6a4a30" strokeWidth="5" />
  </>;
}

function Breakfast({ look }: { look: Look }) {
  const a = look.accent;
  return <>
    <rect width="400" height="400" fill="#b98455" /><path d="M0 78h400M0 170h400M0 262h400M0 342h400" stroke="#a06f43" strokeWidth="4" /><path d="M-20 60l250-90 200 500-250 90z" fill={look.wall} /><path d="M20 46l200 500M190-16l200 500" stroke={a} strokeWidth="6" opacity=".6" />
    <ellipse cx="196" cy="226" rx="118" ry="118" fill="#000" opacity=".16" /><circle cx="190" cy="214" r="116" fill="#fff" /><circle cx="190" cy="214" r="88" fill="#f1ece2" />
    <path d="M124 220c-6-50 40-74 74-56 34 16 30 62-2 78-32 14-66 8-72-22z" fill="#e8a94c" /><path d="M140 204c8-22 34-32 52-20M150 226c16 10 40 8 54-8" stroke="#c57f2c" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M196 262c-10-26 10-44 32-38 26-8 44 14 34 34-6 24-56 32-66 4z" fill="#fff" /><circle cx="230" cy="250" r="16" fill="#f7b52c" /><circle cx="225" cy="245" r="5" fill="#ffe08a" />
    <g fill="#d9482f"><circle cx="246" cy="176" r="13" /><circle cx="262" cy="200" r="12" /></g><path d="M118 262c14-14 40-6 46 14-18 8-38 4-46-14z" fill="#4d8a4c" />
    <circle cx="336" cy="92" r="58" fill="#000" opacity=".12" /><circle cx="330" cy="84" r="56" fill={a} /><circle cx="330" cy="84" r="36" fill="#fff" /><circle cx="330" cy="84" r="30" fill="#6b3f22" /><path d="M316 78c8-10 24-8 28 2" stroke="#b98455" strokeWidth="4" fill="none" strokeLinecap="round" />
    <circle cx="62" cy="68" r="38" fill="#fff" /><circle cx="62" cy="68" r="30" fill="#f59b2e" /><path d="M62 42v52M36 68h52M44 50l36 36M80 50L44 86" stroke="#ffd18a" strokeWidth="3" />
    <path d="M340 190h10v150h-10zM332 180h26v50h-26z" fill="#c9ced6" /><path d="M336 180v34M345 180v34M354 180v34" stroke="#b98455" strokeWidth="3" />
  </>;
}

function Bath({ look }: { look: Look }) {
  const a = look.accent;
  return <>
    <rect width="400" height="400" fill={look.wall} /><g stroke="#000" opacity=".08" strokeWidth="2">{[50, 100, 150, 200, 250].map((y) => <path key={y} d={`M0 ${y}h400`} />)}{[50, 100, 150, 200, 250, 300, 350].map((x) => <path key={x} d={`M${x} 0v300`} />)}</g>
    <path d="M0 300h400v100H0z" fill="#8c98a3" /><path d="M0 300h400v8H0z" fill="#000" opacity=".15" />
    <circle cx="112" cy="116" r="60" fill="#7a5636" /><circle cx="112" cy="116" r="52" fill="#d8e8ec" /><path d="M76 144l64-72M96 156l58-66" stroke="#fff" strokeWidth="8" opacity=".7" />
    <path d="M40 214h146v20H40z" fill="#8f6440" /><path d="M54 234h118v84H54z" fill="#a97d50" /><path d="M113 234v84" stroke="#7a5636" strokeWidth="3" /><path d="M74 192h78c0 16-14 24-39 24s-39-8-39-24z" fill="#fff" /><path d="M110 170h8v18h-8zM110 168h24v7h-24z" fill="#c9a24a" />
    <path d="M318 70h6v178h-6zM282 70h42v6h-42z" fill="#c9a24a" /><path d="M264 76h40l5 9h-50z" fill="#c9a24a" />
    <path d="M206 252h176c0 50-16 80-40 84h-96c-24-4-40-34-40-84z" fill="#fff" /><path d="M330 252h52c0 50-16 80-40 84h-26c14-20 16-50 14-84z" fill="#dde3e6" /><path d="M200 244h188v13H200z" fill="#fff" /><path d="M200 255h188v3H200z" fill="#c3ccd1" /><path d="M234 336h12v14h-12zM340 336h12v14h-12z" fill="#c9a24a" />
    <path d="M222 236h52v64h-52z" fill={a} /><path d="M222 284h52v6h-52z" fill="#fff" opacity=".6" /><ellipse cx="180" cy="368" rx="90" ry="14" fill="#f4ead8" />
    <path d="M12 306h34l-5 46H17z" fill={a} /><path d="M29 308c-26-24-26-60-14-80 12 20 16 48 14 80zM29 308c0-40 12-66 28-74 4 26-8 56-28 74z" fill="#3f7a4d" />
  </>;
}

export function Scene({ look, shot, label }: { look: Look; shot: Shot; label?: string }) {
  const id = useId().replace(/[^\w]/g, ''), s = skies[look.sky];
  return <svg className="scene" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    <defs><linearGradient id={`${id}s`} x2="0" y2="1"><stop stopColor={s.top} /><stop offset=".7" stopColor={s.low} /></linearGradient><linearGradient id={`${id}w`} x2="0" y2="1"><stop stopColor={look.sky === 'senja' ? '#c77f86' : '#2f9fb8'} /><stop offset=".7" stopColor="#1f7f8c" /></linearGradient></defs>
    {shot === 'luar' && <Outside look={look} id={id} />}{shot === 'kamar' && <Bedroom look={look} id={id} />}{shot === 'kolam' && <Pool look={look} id={id} />}{shot === 'sarapan' && <Breakfast look={look} />}{shot === 'mandi' && <Bath look={look} />}
  </svg>;
}
