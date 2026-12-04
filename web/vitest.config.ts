import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: { alias: { '@': path.join(dirname, 'src') } },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', environment: 'node', include: ['test/**/*.test.ts'], exclude: ['test/html/**'] },
      },
      {
        // Needs `npm run build` first: fetches built pages from out/ as plain HTML.
        extends: true,
        test: { name: 'html', environment: 'node', include: ['test/html/**/*.test.ts'] },
      },
    ],
  },
});
