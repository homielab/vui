import { defineConfig, devices } from '@playwright/test'

// Runs against the built documentation site (bun run site:build first).
// It runs locally before a release, not in CI. Point at an installed Chrome with
// PW_CHROMIUM_EXECUTABLE, or install Playwright's own: bunx playwright install chromium.
const executablePath = process.env.PW_CHROMIUM_EXECUTABLE

export default defineConfig({
  testDir: 'tests/e2e',
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:4321',
    reducedMotion: 'reduce',
    ...devices['Desktop Chrome'],
    launchOptions: executablePath ? { executablePath } : {}
  },
  webServer: {
    command: 'bun run --cwd site preview',
    url: 'http://localhost:4321/',
    reuseExistingServer: !process.env.CI
  }
})
