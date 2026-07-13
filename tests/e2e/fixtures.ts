/**
 * Shared fixtures for the HesabYaar E2E suite.
 * Reads credentials from env — never hardcode.
 */
import { test as base, expect, type Page } from "@playwright/test";

export const HY_USER = process.env.HY_E2E_USER ?? "";
export const HY_PASS = process.env.HY_E2E_PASS ?? "";

export const requireCreds = () => {
  if (!HY_USER || !HY_PASS) {
    test.skip(true, "HY_E2E_USER / HY_E2E_PASS not provided — auth-dependent tests skipped");
  }
};

export async function signIn(page: Page): Promise<void> {
  await page.goto("/auth");
  await page.getByLabel(/email/i).fill(HY_USER);
  await page.getByLabel(/password/i).fill(HY_PASS);
  await page.getByRole("button", { name: /sign in|login/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/auth"), { timeout: 20_000 });
}

export async function signOut(page: Page): Promise<void> {
  await page.getByRole("button", { name: /account/i }).click();
  await page.getByRole("menuitem", { name: /sign out/i }).click();
  await page.waitForURL(/\/auth/);
}

export const test = base.extend<{ authedPage: Page }>({
  authedPage: async ({ page }, use) => {
    requireCreds();
    await signIn(page);
    await use(page);
  },
});

export { expect };
