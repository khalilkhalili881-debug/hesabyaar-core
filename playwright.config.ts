/**
 * HesabYaar ERP v1.9.3
 * Enterprise End-to-End Regression Test Suite — Playwright configuration.
 *
 * Additive testing infrastructure only. Does not modify any certified
 * business functionality. Install runtime: `bun add -d @playwright/test`
 * then `bunx playwright install`.
 */
import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.HY_E2E_BASE_URL ?? "http://localhost:8080";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report", open: "never" }],
    ["json", { outputFile: "playwright-report/results.json" }],
    ["junit", { outputFile: "playwright-report/junit.xml" }],
  ],
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    // ---------------- Desktop ----------------
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "firefox-desktop",  use: { ...devices["Desktop Firefox"], viewport: { width: 1440, height: 900 } } },
    { name: "webkit-desktop",   use: { ...devices["Desktop Safari"],  viewport: { width: 1440, height: 900 } } },
    // ---------------- Tablet -----------------
    { name: "chromium-tablet",  use: { ...devices["iPad (gen 7)"] } },
    // ---------------- Mobile -----------------
    { name: "chromium-mobile",  use: { ...devices["Pixel 7"] } },
    { name: "webkit-mobile",    use: { ...devices["iPhone 14"] } },
  ],
  webServer: process.env.HY_E2E_NO_SERVER
    ? undefined
    : {
        command: "bun run dev",
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
