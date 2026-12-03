import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

const dirname = path.dirname(fileURLToPath(import.meta.url));
// Set QB_CHROMIUM_PATH to use an already-installed Chromium instead of
// `npx playwright install chromium`.
const executablePath = process.env.QB_CHROMIUM_PATH || undefined;

export default defineConfig({
  test: {
    projects: [
      {
        // Node tests: token build, checks and server rendering.
        plugins: [react()],
        test: {
          name: 'unit',
          environment: 'node',
          include: ['test/**/*.test.{ts,tsx}'],
        },
      },
      {
        // Every story renders in Chromium and runs its play function and axe.
        extends: true,
        plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: { executablePath } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
