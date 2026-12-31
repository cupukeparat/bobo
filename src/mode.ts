declare const __DEMO__: boolean;
/** Hanya ada pada `npm run build:contoh`: hotel contoh, tanpa PMS. Pada build biasa cabang ini dibuang, jadi data contoh tidak ikut terpasang. */
export const demo = typeof __DEMO__ !== 'undefined' && __DEMO__ ? () => import('./demo.ts') : null;
export const DEMO = demo !== null;
