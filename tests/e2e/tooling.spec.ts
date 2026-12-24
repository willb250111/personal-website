import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Smoke test for step 1: proves Playwright can build, start and load the site,
// and that axe can scan a page. Replaced by the acceptance-criteria tests in step 2.
test("loads the home page from a production build", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toBeVisible();
});

test("axe can scan a page", async ({ page }) => {
  await page.goto("/");

  const results = await new AxeBuilder({ page }).analyze();

  expect(Array.isArray(results.violations)).toBe(true);
});
