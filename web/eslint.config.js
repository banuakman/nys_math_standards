import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import nextPlugin from '@next/eslint-plugin-next';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['.next/**', 'out/**', 'node_modules/**', 'next-env.d.ts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks, '@next/next': nextPlugin },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...nextPlugin.configs.recommended.rules,
      // Pages use plain <a> through the design system's Link (see design-system/docs/gaps.md).
      '@next/next/no-html-link-for-pages': 'off',
      // UI comes from the design system only (test/ui-imports.test.ts checks the rest).
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@base-ui/*', '@tanstack/*'], message: 'Use the components from @qb/design-system.' },
            { group: ['@qb/design-system/src/*', '**/design-system/src/*'], message: 'Import from @qb/design-system.' },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='className']", message: 'No className in /web: use design-system components.' },
        { selector: "JSXAttribute[name.name='style']", message: 'No style in /web: use design-system components.' },
      ],
    },
  },
);
