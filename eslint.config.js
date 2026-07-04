import js from '@eslint/js';
import globals from 'globals';

/**
 * Flat ESLint config. Front-end code (`assets/js`) runs in the browser; everything else
 * (`scripts`, `tests`) runs under Node. Kept as a single small file rather than split configs,
 * since this is a small vanilla-JS project with no bundler or transpilation step.
 */
export default [
  js.configs.recommended,
  {
    ignores: ['node_modules/**'],
  },
  {
    files: ['assets/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    files: ['scripts/**/*.js', 'tests/**/*.js', 'eslint.config.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
  },
  {
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
];
