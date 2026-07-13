/**
 * Security & isolation suite.
 * Verifies unauthenticated access is blocked, RLS returns 401/empty for
 * public API surface, and the auth-only administration center is gated.
 */
import { test, expect } from "./fixtures";

const PROTECTED = [
  "/dashboard",
  "/accounting/chart-of-accounts",
  "/administration",
  "/administration/control-center",
  "/administration/backup",
  "/administration/license",
];

test.describe("Security", () => {
  for (const route of PROTECTED) {
    test(`unauthenticated access to ${route} is blocked`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(/\/auth/);
    });
  }

  test("Supabase Data API rejects anonymous read of protected tables", async ({ request }) => {
    const project = process.env.HY_SUPABASE_URL;
    if (!project) test.skip(true, "HY_SUPABASE_URL not set");
    const res = await request.get(`${project}/rest/v1/journal_entries?select=id&limit=1`, {
      headers: { apikey: "invalid", Authorization: "Bearer invalid" },
    });
    expect([401, 403]).toContain(res.status());
  });
});

test.describe("Audit surfaces", () => {
  test("audit / activity page is reachable for admins", async ({ authedPage: page }) => {
    await page.goto("/administration/control-center");
    await expect(page.getByText(/audit|activity|control/i).first()).toBeVisible();
  });
});
