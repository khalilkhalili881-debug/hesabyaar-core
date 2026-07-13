/**
 * Navigation regression suite — sidebar, command palette, favorites,
 * quick actions, and administration surface.
 */
import { test, expect } from "./fixtures";

test.describe("Navigation", () => {
  test("sidebar renders every top-level category", async ({ authedPage: page }) => {
    for (const cat of ["Dashboard", "Finance", "Sales", "Purchase", "Inventory", "Analytics", "Report Center", "Administration"]) {
      await expect(page.getByRole("button", { name: new RegExp(cat, "i") }).first()).toBeVisible();
    }
  });

  test("collapsing / expanding sidebar toggles width", async ({ authedPage: page }) => {
    const aside = page.locator("aside").first();
    const initial = (await aside.boundingBox())?.width ?? 0;
    await page.getByRole("button", { name: /toggle sidebar/i }).click();
    await expect
      .poll(async () => (await aside.boundingBox())?.width ?? 0)
      .not.toBe(initial);
  });

  test("Ctrl/Cmd+K opens the global command palette", async ({ authedPage: page }) => {
    await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
    await expect(page.getByPlaceholder(/search/i).first()).toBeVisible();
  });

  test("command palette navigates to a module", async ({ authedPage: page }) => {
    await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
    await page.getByPlaceholder(/search/i).first().fill("Trial Balance");
    await page.getByRole("option", { name: /trial balance/i }).first().click();
    await expect(page).toHaveURL(/\/reports\/trial-balance/);
  });

  test("favorites toggle persists across reload", async ({ authedPage: page }) => {
    await page.goto("/reports/trial-balance");
    await page.getByRole("link", { name: /trial balance/i }).first().hover();
    const star = page.getByRole("button", { name: /add favorite|remove favorite/i }).first();
    await star.click();
    await page.reload();
    await expect(page.getByText(/favorites/i).first()).toBeVisible();
  });

  test("recent modules appear after visiting a page", async ({ authedPage: page }) => {
    await page.goto("/reports/ledger");
    await page.goto("/dashboard");
    await expect(page.getByText(/recent/i).first()).toBeVisible();
  });

  test("? opens keyboard shortcuts dialog", async ({ authedPage: page }) => {
    await page.keyboard.press("?");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText(/keyboard/i).first()).toBeVisible();
  });

  test("administration center surfaces enterprise sections", async ({ authedPage: page }) => {
    await page.goto("/administration");
    for (const label of ["Control Center", "License", "Backup", "Sync", "Conflict"]) {
      await expect(page.getByText(new RegExp(label, "i")).first()).toBeVisible();
    }
  });
});
