import { posix } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Where the site is served from, e.g. "/recipes". Empty for a domain of its own.
  base: posix.join('/', process.env.BASE_PATH ?? '', '/'),
  appType: 'mpa',
  build: { rolldownOptions: { input: ['src/style.css', 'src/client.tsx', 'src/offline.ts'] } },
  plugins: [react()],
});
