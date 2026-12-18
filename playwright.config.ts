import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  timeout: 95000,
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173/element-x/',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium', launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
    },
    { name: 'webkit', use: { browserName: 'webkit' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  webServer: {
    command:
      'npm run preview -- --bypass-lock --base /element-x/ --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/element-x/',
    reuseExistingServer: false,
  },
})
