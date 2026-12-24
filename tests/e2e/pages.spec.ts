import { expect, test } from "@playwright/test";

import {
  BACK_HOME_LINK_NAME,
  HOME_PATH,
  NOT_FOUND_HEADING,
  NOT_FOUND_PATHS,
  SITE_PAGES,
  VIEWPORTS,
  mainNav,
  openMissingPage,
  openPage,
} from "./helpers";

test.use({ viewport: VIEWPORTS.desktop });

for (const { path, heading } of SITE_PAGES) {
  test(`AC1: ${path} opens with a placeholder heading`, async ({ page }) => {
    await openPage(page, path);

    const headings = page.getByRole("heading", { level: 1 });
    await expect(headings).toHaveCount(1);
    await expect(headings).toBeVisible();
    await expect(headings).toHaveText(heading);
  });
}

for (const path of NOT_FOUND_PATHS) {
  test(`AC5: ${path} shows the friendly 404 page`, async ({ page }) => {
    await openMissingPage(page, path);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(NOT_FOUND_HEADING);
    // The home link must be in the page body, not only in the menu.
    const backHome = page.getByRole("main").getByRole("link", { name: BACK_HOME_LINK_NAME });
    await expect(backHome).toBeVisible();
    await expect(backHome).toHaveAttribute("href", HOME_PATH);
    await expect(mainNav(page).getByRole("link", { name: "Home", exact: true })).toBeVisible();
  });
}
