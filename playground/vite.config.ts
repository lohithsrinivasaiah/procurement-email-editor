import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/** The playground, run from the package's source. */
export default defineConfig({
  root: __dirname,
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5181 },
  resolve: { alias: { 'procurement-email-editor': resolve(__dirname, '../src/index.ts') } },
});
