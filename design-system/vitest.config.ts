import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Node tests for scripts and server rendering. Story tests run through
// vitest.storybook.config.ts in a real browser.
export default defineConfig({
  plugins: [react()],
  test: {
    name: 'unit',
    environment: 'node',
    include: ['test/**/*.test.{ts,tsx}'],
  },
});
