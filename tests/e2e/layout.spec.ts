import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import {
  HOME_PATH,
  NOT_FOUND_PATHS,
  PHONE_TAG,
  SITE_PAGES,
  VIEWPORTS,
  mainNav,
  menuButton,
  openMenu,
  openMissingPage,
  openPage,
} from "./helpers";

async function expectNoSidewaysOverflow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(widths.content, "page width vs. viewport width").toBeLessThanOrEqual(widths.viewport);
}

// The site layout must be present, so a missing page can't pass by being empty.
async function expectSiteLayout(page: Page, isMenuButtonExpected: boolean): Promise<void> {
  if (isMenuButtonExpected) {
    await expect(menuButton(page)).toBeVisible();
  } else {
    await expect(mainNav(page)).toBeVisible();
  }
}

const OVERFLOW_WIDTHS = [
  { label: "375px", viewport: VIEWPORTS.phone, tag: [PHONE_TAG], usesMenuButton: true },
  { label: "768px", viewport: VIEWPORTS.tablet, tag: [], usesMenuButton: false },
  { label: "1440px", viewport: VIEWPORTS.desktop, tag: [], usesMenuButton: false },
] as const;

for (const { label, viewport, tag, usesMenuButton } of OVERFLOW_WIDTHS) {
  test.describe(`at ${label}`, { tag: [...tag] }, () => {
    test.use({ viewport });

    for (const { path } of SITE_PAGES) {
      test(`AC4: ${path} does not overflow sideways at ${label}`, async ({ page }) => {
        await openPage(page, path);
        await expectSiteLayout(page, usesMenuButton || path === HOME_PATH);

        await expectNoSidewaysOverflow(page);
      });
    }

    test(`AC4: the 404 page does not overflow sideways at ${label}`, async ({ page }) => {
      await openMissingPage(page, NOT_FOUND_PATHS[0]);
      await expectSiteLayout(page, usesMenuButton);

      await expectNoSidewaysOverflow(page);
    });

    if (usesMenuButton) {
      test(`AC4: the open menu does not overflow sideways at ${label}`, async ({ page }) => {
        await openPage(page, "/about");
        await openMenu(page);

        await expectNoSidewaysOverflow(page);
      });
    }
  });
}

async function expectAaContrast(page: Page): Promise<void> {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  const failures = results.violations.flatMap((violation) =>
    violation.nodes.map((node) => `${node.target.join(" ")}: ${node.failureSummary}`),
  );
  expect(failures).toEqual([]);
}

test.describe("contrast", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  for (const { path } of SITE_PAGES) {
    test(`Design: ${path} text contrast meets WCAG AA`, async ({ page }) => {
      await openPage(page, path);
      // Home hides its menu behind the button, so check the menu open.
      if (path === HOME_PATH) await openMenu(page);

      await expectAaContrast(page);
    });
  }

  test.describe("small screens", { tag: PHONE_TAG }, () => {
    test.use({ viewport: VIEWPORTS.phone });

    test("Design: the open menu text contrast meets WCAG AA at 375px", async ({ page }) => {
      await openPage(page, "/about");
      await openMenu(page);

      await expectAaContrast(page);
    });
  });

  test("Design: the 404 page text contrast meets WCAG AA", async ({ page }) => {
    await openMissingPage(page, NOT_FOUND_PATHS[0]);
    await expect(mainNav(page)).toBeVisible();

    await expectAaContrast(page);
  });
});
