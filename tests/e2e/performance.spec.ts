/**
 * Performance regression suite.
 * Uses the Navigation Timing API to enforce budget on cold + warm loads.
 */
import { test, expect } from "./fixtures";

const BUDGETS_MS = {
  boot: 4_000,
  dashboard: 5_000,
  navigation: 2_500,
};

async function measure(page: import("@playwright/test").Page, url: string) {
  const start = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForLoadState("networkidle");
  return Date.now() - start;
}

test.describe("Performance", () => {
  test("cold boot under budget", async ({ page }) => {
    const t = await measure(page, "/");
    expect(t, `boot took ${t}ms`).toBeLessThan(BUDGETS_MS.boot);
  });

  test("dashboard load under budget", async ({ authedPage: page }) => {
    const t = await measure(page, "/dashboard");
    expect(t, `dashboard took ${t}ms`).toBeLessThan(BUDGETS_MS.dashboard);
  });

  test("warm navigation between reports under budget", async ({ authedPage: page }) => {
    await page.goto("/reports");
    const t = await measure(page, "/reports/trial-balance");
    expect(t, `warm nav took ${t}ms`).toBeLessThan(BUDGETS_MS.navigation);
  });
});
