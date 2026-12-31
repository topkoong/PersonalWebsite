import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['**/dist/'] },
  js.configs.recommended,
  { files: ['server/**', '*.js', 'client/vite.config.js'], languageOptions: { globals: globals.node } },
  {
    files: ['client/src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // ESLint alone can't see that <Page /> uses Page, so skip component names.
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z]', argsIgnorePattern: '^([A-Z]|next$)' }],
    },
  },
];
