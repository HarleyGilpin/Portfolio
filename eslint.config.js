import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'build', '.react-router']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      // `motion` is only referenced as <motion.div>, which core no-unused-vars can't see
      'no-unused-vars': ['error', { varsIgnorePattern: '^([A-Z_]|motion$)' }],
      // React Router route modules export these alongside the component
      'react-refresh/only-export-components': ['error', {
        allowConstantExport: true,
        allowExportNames: ['loader', 'clientLoader', 'HydrateFallback', 'meta', 'links', 'ErrorBoundary'],
      }],
    },
  },
  {
    files: ['api/**/*.js', 'tests/**/*.js', 'scripts/**/*.js', '*.config.js', 'app/**/*.server.js'],
    languageOptions: {
      globals: globals.node,
    },
  },
])
