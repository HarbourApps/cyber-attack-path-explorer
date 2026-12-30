import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps the build portable: it can be dropped into any static host
// (GitHub Pages, Netlify, S3, or a sub-folder of a portfolio site) without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
