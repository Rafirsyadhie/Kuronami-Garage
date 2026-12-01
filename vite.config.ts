/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolveSiteUrl } from './scripts/site-url.mjs';

// Canonical, Open Graph and JSON-LD URLs; read in src/lib/meta.ts.
process.env.VITE_SITE_URL = resolveSiteUrl();

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  preview: { port: 4173 },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
