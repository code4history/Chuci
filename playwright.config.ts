import { defineConfig, devices } from '@playwright/test';

// Chuci 自身の実ブラウザ試験（chromium のみ）。vite の開発サーバーで src を直接読む
const PORT = 5179;

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'list' : [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], headless: true } },
  ],
  webServer: {
    command: `node_modules/.bin/vite --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/e2e/fixtures/carousel.html`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
