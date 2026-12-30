import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Where the site is served from, e.g. "/recipes-2027". Empty for a domain of its own.
  base: `${process.env.BASE_PATH ?? ''}/`,
  appType: 'mpa',
  build: { rolldownOptions: { input: ['src/style.css', 'src/client.tsx'] } },
  plugins: [react()],
});
