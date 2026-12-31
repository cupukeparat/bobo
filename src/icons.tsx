import type { Category, Facility } from './data.ts';

const paths = {
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21', heart: 'M12 20.5C5 15.5 3 12 3 8.8A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 9 2.2c0 3.2-2 6.7-9 11.7z',
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', close: 'M5 5l14 14M19 5L5 19', filter: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c1-4 4-5.5 7.5-5.5s6.500 1.500 7.500 5.500', check: 'M5 12.500l4.500 4.500L19 7.500', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
  semua: 'M12 3l2.600 5.700 6.200.7-4.600 4.200 1.300 6.100L12 16.600l-5.500 3.100 1.300-6.100L3.200 9.400l6.200-.7z',
  pantai: 'M3 20c3-2 6-2 9 0s6 2 9 0M12 17V6M4 11a8 7 0 0 1 16 0zM12 4v1', gunung: 'M2.500 19L9 7l4 7 2.500-4L21.500 19zM7 11l2 1.500 2-1.500', sawah: 'M12 21V9M12 13c-4 0-6-2-6-6 4 0 6 2 6 6zM12 10c0-4 2-6 6-6 0 4-2 6-6 6zM4 21h16', kota: 'M4 20V9h7v11M11 20V4h9v16M2.500 20h19M14 8h3M14 12h3M14 16h3M7 13h1M7 16h1', warisan: 'M3 12l5-3 2-4h4l2 4 5 3zM5 12v8M19 12v8M10 20v-5h4v5M3 20h18',
  wifi: 'M3 9.500a13 13 0 0 1 18 0M6.500 13a8 8 0 0 1 11 0M9.700 16.300a3.500 3.500 0 0 1 4.600 0M12 19.500v.01', kolam: 'M3 17c3-2 6-2 9 0s6 2 9 0M3 21c3-2 6-2 9 0s6 2 9 0M8 14V6a2 2 0 0 1 4 0M16 14V6a2 2 0 0 1 4 0M8 10h8', parkir: 'M5 4h14v16H5zM10 16V8h3a2.500 2.500 0 0 1 0 5h-3', sarapan: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2 2 0 0 1 0 5h-2M8 3v3M12 3v3', ac: 'M3 5h18v7H3zM7 9h10M7 15c0 2-1 2-1 4M12 15c0 2-1 2-1 4M17 15c0 2-1 2-1 4', restoran: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4', spa: 'M12 20c-6 0-9-3-9-8 4 0 7 2 9 8zM12 20c6 0 9-3 9-8-4 0-7 2-9 8zM12 16c-3-4-3-8 0-12 3 4 3 8 0 12z', keluarga: 'M8 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM17 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 20v-3a5 5 0 0 1 10 0v3M14 20v-2a3.500 3.500 0 0 1 7 0v2',
} satisfies Record<Category | Facility | string, string>;
export type IconName = keyof typeof paths;
export const Icon = ({ name, size = 24 }: { name: IconName; size?: number }) => <svg className="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;
export const Moon = () => <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M20.5 21.5A9 9 0 0 1 12 7a9.5 9.5 0 1 0 12.5 12.5 9 9 0 0 1-4 2z" fill="#f7c948" /></svg>;
