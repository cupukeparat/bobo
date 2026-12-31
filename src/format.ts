const DAY = 86_400_000;
const utc = (date: string) => new Date(`${date}T00:00:00Z`);
const fmt = (o: Intl.DateTimeFormatOptions) => { const f = new Intl.DateTimeFormat('id-ID', { ...o, timeZone: 'UTC' }); return (d: string) => f.format(utc(d)); };

export const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(+utc(s)) && utc(s).toISOString().startsWith(s);
export const addDays = (date: string, n: number) => new Date(+utc(date) + n * DAY).toISOString().slice(0, 10);
export const nights = (from: string, to: string) => Math.round((+utc(to) - +utc(from)) / DAY);
export const weekday = (date: string) => utc(date).getUTCDay();
export const today = () => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

export const dateLong = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
export const dateFull = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const dayMonth = fmt({ day: 'numeric', month: 'short' });
export const monthName = fmt({ month: 'long', year: 'numeric' });

/** Uang mengikuti PMS: bilangan bulat satuan terkecil; IDR berarti rupiah. */
const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
export const rupiah = (n: number) => idr.format(n);
