import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import storybook from 'eslint-plugin-storybook';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['generated/**', 'storybook-static/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Components style through CSS Modules and tokens only.
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='style'][value.expression.type='ObjectExpression']",
          message: 'No inline style objects in components: use CSS Modules with semantic tokens.',
        },
      ],
    },
  },
  ...storybook.configs['flat/recommended'],
);
