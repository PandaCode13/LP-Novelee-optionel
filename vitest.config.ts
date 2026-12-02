/*
 * Configuration des tests unitaires et des composants React avec Vitest.
 * Les tests navigateur Playwright sont exclus de cette configuration et ont
 * leur propre fichier de configuration à la racine du projet.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/TESTS/setup.ts'],
    include: ['src/TESTS/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['src/TESTS/**'],
    },
  },
})
