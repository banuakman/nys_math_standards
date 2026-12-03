import type { Preview } from '@storybook/react-vite';
import '@fontsource-variable/inter';
import '../generated/tokens.css';
import './preview.css';

const preview: Preview = {
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    // Every story runs axe. 'error' fails the story test on any violation.
    a11y: { test: 'error' },
  },
};

export default preview;
