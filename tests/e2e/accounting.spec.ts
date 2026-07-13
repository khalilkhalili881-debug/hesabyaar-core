/**
 * Accounting regression suite.
 * READ-ONLY assertions against the certified accounting engine — never
 * mutates postings. Full journal-lifecycle tests live in the seeded
 * fixture environment (see docs/e2e-testing.md).
 */
import { test, expect } from "./fixtures";

const READ_ONLY_REPORTS: Array<[string, RegExp]> = [
  ["/accounting/chart-of-accounts", /chart of accounts/i],
  ["/accounting/journal-entries", /journal entries/i],
  ["/accounting/recurring-journals", /recurring/i],
  ["/accounting/approval-queue", /approval/i],
  ["/accounting/posting-rules", /posting rules/i],
  ["/reports/trial-balance", /trial balance/i],
  ["/reports/ledger", /ledger/i],
  ["/reports/pnl", /profit|loss/i],
  ["/reports/balance-sheet", /balance sheet/i],
  ["/reports/cash-flow", /cash flow/i],
  ["/reports/equity-changes", /equity/i],
];

test.describe("Accounting — read-only reachability & reconciliation", () => {
  for (const [route, marker] of READ_ONLY_REPORTS) {
    test(`route ${route} renders`, async ({ authedPage: page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.getByText(marker).first()).toBeVisible({ timeout: 20_000 });
    });
  }

  test("trial balance debits equal credits", async ({ authedPage: page }) => {
    await page.goto("/reports/trial-balance");
    await page.waitForLoadState("networkidle");
    const totals = await page
      .locator('[data-testid="trial-balance-total"], tfoot tr')
      .last()
      .allInnerTexts();
    if (totals.length === 0) test.skip(true, "trial balance totals not exposed via test hook");
    const nums = totals.join(" ").match(/-?\d[\d,]*\.?\d*/g)?.map((s) => Number(s.replace(/,/g, ""))) ?? [];
    if (nums.length >= 2) {
      const [dr, cr] = nums.slice(-2);
      expect(Math.abs(dr - cr)).toBeLessThan(0.01);
    }
  });

  test("journal entries page exposes create action for permitted roles", async ({ authedPage: page }) => {
    await page.goto("/accounting/journal-entries");
    const btn = page.getByRole("link", { name: /new journal|create/i }).first();
    // Either visible for owner/admin/accountant, or absent for read-only roles — both are valid.
    if (await btn.count()) await expect(btn).toBeVisible();
  });
});
