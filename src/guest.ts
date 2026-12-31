export type Guest = { name: string; phone: string; email: string; notes: string };

export function checkGuest(g: Guest): Partial<Record<keyof Guest, string>> {
  const e: Partial<Record<keyof Guest, string>> = {};
  if (g.name.trim().length < 2) e.name = 'Isi nama lengkap tamu.';
  if (!/^\+?\d{9,15}$/.test(g.phone.replace(/[\s().-]/g, ''))) e.phone = 'Isi nomor yang benar, misalnya 0812 3456 7890.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(g.email.trim())) e.email = 'Isi email yang benar, misalnya nama@contoh.com.';
  return e;
}
