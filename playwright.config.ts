import { defineConfig, devices } from '@playwright/test'

const url = process.env.GRAPHLAB_TEST_URL ?? 'http://localhost:4173'
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: url, trace: 'retain-on-failure',
    launchOptions: process.env.GRAPHLAB_CHROMIUM ? { executablePath: process.env.GRAPHLAB_CHROMIUM } : undefined },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.GRAPHLAB_TEST_URL ? undefined : {
    command: 'npm run dev -- --host localhost --port 4173 --strictPort',
    url, reuseExistingServer: !process.env.CI, timeout: 45_000,
  },
})
