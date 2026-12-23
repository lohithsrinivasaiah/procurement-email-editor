import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // The playground imports the package by its name.
  resolve: { alias: { 'procurement-email-editor': resolve(__dirname, 'src/index.ts') } },
  test: {
    environment: 'jsdom',
    // axe needs the frame and the page to share one window, which the other pools do not give.
    pool: 'vmThreads',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['{src,playground}/**/*.test.{ts,tsx}'],
    testTimeout: 15000,
  },
});
