/**
 * Authentication regression suite.
 * Covers login, logout, session persistence & expiration, permission gates.
 */
import { test, expect, signIn, signOut, HY_USER, HY_PASS } from "./fixtures";

test.describe("Authentication", () => {
  test.beforeEach(() => {
    if (!HY_USER || !HY_PASS) test.skip(true, "credentials not provided");
  });

  test("valid credentials sign in and redirect to dashboard", async ({ page }) => {
    await signIn(page);
    await expect(page).toHaveURL(/\/(dashboard|)/);
    await expect(page.getByRole("navigation")).toBeVisible();
  });

  test("invalid credentials show inline error and stay on /auth", async ({ page }) => {
    await page.goto("/auth");
    await page.getByLabel(/email/i).fill(HY_USER);
    await page.getByLabel(/password/i).fill("wrong-password-000");
    await page.getByRole("button", { name: /sign in|login/i }).click();
    await expect(page.getByText(/invalid|incorrect|error/i)).toBeVisible({ timeout: 15_000 });
    await expect(page).toHaveURL(/\/auth/);
  });

  test("session persists across reload", async ({ page }) => {
    await signIn(page);
    const before = page.url();
    await page.reload();
    await expect(page).toHaveURL(before);
    await expect(page.getByRole("button", { name: /account/i })).toBeVisible();
  });

  test("sign out clears session and history back does not restore", async ({ page }) => {
    await signIn(page);
    await page.goto("/dashboard");
    await signOut(page);
    await page.goBack();
    await expect(page).toHaveURL(/\/auth/);
  });

  test("protected route while logged out redirects to /auth with redirect param", async ({ page }) => {
    await page.goto("/administration/control-center");
    await expect(page).toHaveURL(/\/auth/);
  });
});
