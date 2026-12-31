import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  preview: {
    // Sama dengan deploy/web.conf, supaya pelanggaran CSP ketahuan sebelum dipasang.
    headers: { 'content-security-policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" },
  },
  build: { assetsInlineLimit: 0 },
});
