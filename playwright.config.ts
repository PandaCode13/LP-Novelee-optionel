/*
 * Configuration des tests de bout en bout dans un navigateur.
 * Playwright démarre le serveur Vite et réutilise un serveur local déjà lancé
 * hors CI pour accélérer les exécutions de développement.
 */
import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './src/TESTS',
  testMatch: '**/*.e2e.spec.ts',
  fullyParallel: true,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
