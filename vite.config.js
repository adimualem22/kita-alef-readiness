import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps every asset path relative so the app works on GitHub Pages subpaths and Netlify.
// Shown to the parent in the settings, to tell which version the phone runs.
const build = new Date().toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });

export default defineConfig({
  base: './',
  define: { __BUILD__: JSON.stringify(build) },
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1500 },
});
