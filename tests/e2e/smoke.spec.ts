/**
 * Smoke suite — runs before every release.
 * Verifies the application boots and critical public routes render.
 */
import { test, expect } from "./fixtures";

test.describe("@smoke — application boot", () => {
  test("landing route serves 200 and renders shell", async ({ page }) => {
    const res = await page.goto("/");
    expect(res?.status(), "root route must respond").toBeLessThan(400);
    await expect(page).toHaveTitle(/hesabyaar|erp/i);
  });

  test("auth page renders", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
  });

  test("unknown route shows not-found boundary", async ({ page }) => {
    await page.goto("/__does_not_exist__");
    await expect(page.getByText(/not found|404|missing/i)).toBeVisible();
  });

  test("no console errors on boot", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    // filter out expected auth 401s
    const critical = errors.filter((e) => !/401|unauthorized|network/i.test(e));
    expect(critical, `unexpected console errors:\n${critical.join("\n")}`).toHaveLength(0);
  });
});
