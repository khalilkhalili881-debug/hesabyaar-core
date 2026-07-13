/**
 * Responsive suite — critical workflows on tablet + mobile viewports.
 * Runs once per Playwright project (chromium/firefox/webkit) × viewport.
 */
import { test, expect } from "./fixtures";

test.describe("Responsive shell", () => {
  test("mobile menu opens the off-canvas sidebar", async ({ authedPage: page, isMobile }) => {
    test.skip(!isMobile, "mobile-only test");
    await page.goto("/dashboard");
    await page.getByRole("button", { name: /menu/i }).click();
    await expect(page.getByRole("navigation")).toBeVisible();
  });

  test("desktop sidebar is visible without opening a sheet", async ({ authedPage: page, isMobile }) => {
    test.skip(!!isMobile, "desktop-only test");
    await page.goto("/dashboard");
    await expect(page.locator("aside").first()).toBeVisible();
  });

  test("critical navigation works on every viewport", async ({ authedPage: page }) => {
    for (const route of ["/dashboard", "/reports/trial-balance", "/inventory/stock"]) {
      const res = await page.goto(route);
      expect(res?.status()).toBeLessThan(400);
    }
  });
});
