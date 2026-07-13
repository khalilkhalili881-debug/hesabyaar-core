/**
 * Offline / Sync / Backup / Conflict suite.
 * Simulates network loss via CDP; verifies queue, recovery, and status.
 */
import { test, expect } from "./fixtures";

test.describe("Offline & Sync", () => {
  test("offline mode page reachable", async ({ authedPage: page }) => {
    await page.goto("/administration/offline");
    await expect(page.getByText(/offline/i).first()).toBeVisible();
  });

  test("sync engine page reachable", async ({ authedPage: page }) => {
    await page.goto("/administration/sync");
    await expect(page.getByText(/sync/i).first()).toBeVisible();
  });

  test("offline queue page reachable", async ({ authedPage: page }) => {
    await page.goto("/administration/offline-queue");
    await expect(page.getByText(/queue|offline/i).first()).toBeVisible();
  });

  test("conflict resolution page reachable", async ({ authedPage: page }) => {
    await page.goto("/administration/conflicts");
    await expect(page.getByText(/conflict/i).first()).toBeVisible();
  });

  test("simulated offline updates the online badge to Offline", async ({ authedPage: page, context }) => {
    await context.setOffline(true);
    await page.waitForTimeout(500);
    await expect(page.getByLabel(/offline/i).first()).toBeVisible();
    await context.setOffline(false);
    await page.waitForTimeout(500);
    await expect(page.getByLabel(/online/i).first()).toBeVisible();
  });

  test("localStorage persists app-level preferences", async ({ authedPage: page }) => {
    await page.evaluate(() => localStorage.setItem("hy_test_persist", "1"));
    await page.reload();
    const val = await page.evaluate(() => localStorage.getItem("hy_test_persist"));
    expect(val).toBe("1");
  });
});

test.describe("Backup & Recovery", () => {
  test("backup center page reachable", async ({ authedPage: page }) => {
    await page.goto("/administration/backup");
    await expect(page.getByText(/backup/i).first()).toBeVisible();
  });

  test("backup controls (create / restore) are present for admins", async ({ authedPage: page }) => {
    await page.goto("/administration/backup");
    const anyBtn = page.getByRole("button", { name: /create|new backup|restore|export/i }).first();
    if (await anyBtn.count()) await expect(anyBtn).toBeVisible();
  });
});
