import type { StorybookConfig } from '@storybook/react-vite';

// Storybook is the component inventory: one story per meaningful state, an
// accessibility check on every story. It is not a prose documentation site.
const config: StorybookConfig = {
  framework: '@storybook/react-vite',
  stories: ['../src/**/*.stories.tsx'],
  addons: ['@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  typescript: { reactDocgen: 'react-docgen-typescript' },
};

export default config;
