import { defineConfig, devices } from '@playwright/test';
import { cucumberReporter, defineBddConfig } from 'playwright-bdd';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  steps: ['steps/**/*.ts', 'fixtures/**/*.ts'],
});

const isCI = !!process.env.CI;

/**
 * See https://playwright.dev/docs/test-configuration and https://vitalets.github.io/playwright-bdd
 */
export default defineConfig({
  testDir,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // The suite runs against a shared public demo site; keep load on it modest.
  workers: isCI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [
    ...(isCI ? [['github'] as const] : []),
    ['list'],
    ['html', { open: 'never' }],
    // Cucumber-style reports in reports/: Given/When/Then HTML, JUnit XML for CI dashboards,
    // and Cucumber JSON for tools such as Allure or Xray. Videos and traces stay in the
    // Playwright HTML report to keep these files small; failure screenshots are embedded.
    cucumberReporter('html', {
      outputFile: 'reports/cucumber-report.html',
      skipAttachments: ['video/webm', 'application/zip'],
    }),
    cucumberReporter('junit', {
      outputFile: 'reports/junit.xml',
      suiteName: 'EcommercePlaywright',
    }),
    cucumberReporter('json', {
      outputFile: 'reports/cucumber-report.json',
      skipAttachments: ['video/webm', 'application/zip'],
    }),
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://practicesoftwaretesting.com',
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  ],
});
