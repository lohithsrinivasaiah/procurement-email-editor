import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as {
  dependencies: Record<string, string>;
  peerDependencies: Record<string, string>;
};
const external = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)];
const entry = resolve(__dirname, 'src/index.ts');
const dist = resolve(__dirname, 'dist');

/** The two stylesheets: styles.css, compiled, and tailwind.css, the theme and the files an app's own Tailwind has to scan. */
function stylesheets(): Plugin {
  return {
    name: 'editor-stylesheets',
    transform: (code, id) =>
      id === entry ? { code: `import './styles/index.css';\n${code}`, map: null } : null,
    closeBundle() {
      const theme = readFileSync(resolve(__dirname, 'src/styles/theme.css'), 'utf8');
      writeFileSync(resolve(dist, 'tailwind.css'), `@source './index.js';\n${theme}`);
    },
  };
}

export default defineConfig({
  root: __dirname,
  plugins: [
    react(),
    tailwindcss(),
    stylesheets(),
    dts({
      tsconfigPath: resolve(__dirname, 'tsconfig.json'),
      include: ['src'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test'],
      rollupTypes: true,
      // A CommonJS app needs its own declaration file, or TypeScript reads the .d.ts as ESM.
      afterBuild: () => copyFileSync(resolve(dist, 'index.d.ts'), resolve(dist, 'index.d.cts')),
    }),
  ],
  build: {
    lib: {
      entry,
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: (id) =>
        external.some((name) => id === name || id.startsWith(`${name}/`)) ||
        id === 'react/jsx-runtime',
      output: { banner: "'use client';" },
      onwarn(warning, warn) {
        // Expected: components carry their own 'use client', and the banner above replaces it.
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning);
      },
    },
    sourcemap: false,
  },
});
