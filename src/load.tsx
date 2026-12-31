import { useEffect, useState } from 'react';

/** `fresh` false berarti `data` masih milik pilihan sebelumnya; harganya tidak boleh dipakai memesan. */
export function useLoad<T>(load: () => Promise<T>, key: string): { data?: T; fresh: boolean; failed: boolean; retry: () => void } {
  const [state, set] = useState<{ key?: string; data?: T; failed?: boolean }>({}), [tries, again] = useState(0);
  const turn = `${key} ${tries}`;
  useEffect(() => {
    let live = true;
    load().then((data) => live && set({ key: turn, data }), () => live && set({ key: turn, failed: true }));
    return () => { live = false; };
    // `turn` mewakili semua yang dipakai `load`.
  }, [turn]);
  const fresh = state.key === turn;
  return { data: state.data, fresh, failed: fresh && Boolean(state.failed), retry: () => again((n) => n + 1) };
}
export const Loading = ({ text }: { text: string }) => <div className="loading" role="status">{text}</div>;
export const Failed = ({ retry, what = 'Data hotel' }: { retry: () => void; what?: string }) => <div className="empty" role="alert"><h2>{what} gagal dimuat</h2><p>Periksa koneksi internet, lalu coba lagi.</p><button type="button" className="btn" onClick={retry}>Coba lagi</button></div>;
