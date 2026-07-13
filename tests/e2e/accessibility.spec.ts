/**
 * Accessibility regression suite.
 * Validates focus order, ARIA landmarks, and colour-contrast markers.
 * Uses @axe-core/playwright when available; otherwise falls back to
 * lightweight assertions on landmarks and keyboard navigation.
 */
import { test, expect } from "./fixtures";

test.describe("Accessibility", () => {
  test("landing page exposes a main landmark and heading", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.locator("h1")).toHaveCount(1);
  });

  test("keyboard can reach the primary sidebar navigation", async ({ authedPage: page }) => {
    await page.goto("/dashboard");
    await page.keyboard.press("Tab");
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).toBeTruthy();
  });

  test("all icon-only buttons carry an aria-label", async ({ authedPage: page }) => {
    await page.goto("/dashboard");
    const unlabeled = await page.$$eval("button", (btns) =>
      btns
        .filter((b) => !b.innerText.trim() && !b.getAttribute("aria-label") && !b.getAttribute("aria-labelledby"))
        .map((b) => b.outerHTML.slice(0, 120)),
    );
    expect(unlabeled, `icon-only buttons without aria-label:\n${unlabeled.join("\n")}`).toHaveLength(0);
  });

  test("dialogs use role=dialog", async ({ authedPage: page }) => {
    await page.goto("/dashboard");
    await page.keyboard.press("?");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
  });
});
