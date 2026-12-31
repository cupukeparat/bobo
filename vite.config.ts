import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  define: { __DEMO__: JSON.stringify(mode === 'contoh') },
  plugins: [react()],
  server: { proxy: { '/v1/public': 'http://localhost:3000' } },
  preview: {
    proxy: { '/v1/public': 'http://localhost:3000' },
    // Sama dengan deploy/web.conf, supaya pelanggaran CSP ketahuan sebelum dipasang.
    headers: { 'content-security-policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" },
  },
  build: { assetsInlineLimit: 0 },
}));
