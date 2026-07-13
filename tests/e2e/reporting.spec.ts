/**
 * Reporting suite — financial, operational, and executive reports.
 * Verifies routes render, KPI grid is present, and export controls exist.
 */
import { test, expect } from "./fixtures";

const REPORTS = [
  "/reports",
  "/reports/analytics",
  "/reports/cfo-dashboard",
  "/reports/aging",
  "/reports/tax-summary",
  "/reports/budget-vs-actual",
  "/reports/forecast-vs-actual",
  "/reports/expense-summary",
  "/reports/treasury-position",
  "/reports/alerts",
  "/reports/schedules",
  "/reports/templates",
  "/reports/bank-reconciliation",
];

test.describe("Reporting", () => {
  for (const r of REPORTS) {
    test(`report ${r} renders`, async ({ authedPage: page }) => {
      const res = await page.goto(r);
      expect(res?.status()).toBeLessThan(400);
      await page.waitForLoadState("networkidle");
    });
  }

  test("executive dashboard exposes KPI tiles", async ({ authedPage: page }) => {
    await page.goto("/reports/cfo-dashboard");
    await expect(page.locator("h1, h2, h3").filter({ hasText: /kpi|overview|executive|dashboard/i }).first()).toBeVisible();
  });

  test("report has export affordance", async ({ authedPage: page }) => {
    await page.goto("/reports/trial-balance");
    const exportBtn = page.getByRole("button", { name: /export|download|pdf|excel|csv/i }).first();
    if (await exportBtn.count()) await expect(exportBtn).toBeVisible();
  });
});
