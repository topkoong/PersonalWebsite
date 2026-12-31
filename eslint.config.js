import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['**/dist/', 'coverage/', 'playwright-report/', 'test-results/'] },
  js.configs.recommended,
  {
    rules: {
      // An unused argument before one that is used is fine. Express needs `next` to spot error handlers.
      'no-unused-vars': ['error', { argsIgnorePattern: '^next$' }],
      eqeqeq: 'error',
      'prefer-const': 'error',
    },
  },
  {
    files: ['server/**', 'e2e/**', '*.js', 'client/vite.config.js'],
    languageOptions: { globals: globals.node },
  },
  // The browser tests send some of their code to the page.
  { files: ['e2e/**'], languageOptions: { globals: globals.browser } },
  {
    files: ['client/{src,test}/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  prettier, // turns off rules about formatting, which Prettier handles
];
