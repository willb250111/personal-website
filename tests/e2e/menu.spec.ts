import { expect, test, type Page } from "@playwright/test";

import {
  HOME_PATH,
  MENU_LINKS,
  NOT_FOUND_PATHS,
  PHONE_TAG,
  SITE_PAGES,
  VIEWPORTS,
  mainNav,
  menuButton,
  openMenu,
  openMissingPage,
  openPage,
  tabKey,
  tabTo,
} from "./helpers";

const MENU_NAMES = MENU_LINKS.map((link) => link.name);
const MENU_HREFS = MENU_LINKS.map((link) => link.href);
const OTHER_PAGES = SITE_PAGES.filter((sitePage) => sitePage.path !== HOME_PATH);
const ABOUT_PATH = "/about";
// Enough presses to cycle through the toggle and every link twice.
const FOCUS_TRAP_PRESSES = (MENU_LINKS.length + 1) * 2;
// Reduced motion allows only near-instant changes (the common 0.01ms reset).
const MAX_REDUCED_MOTION_SECONDS = 0.01;

async function expectMenuLinksInOrder(page: Page): Promise<void> {
  const links = mainNav(page).getByRole("link");
  await expect(links).toHaveText(MENU_NAMES);
  const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute("href")));
  expect(hrefs).toEqual(MENU_HREFS);
}

// Reads hrefs inside <nav aria-label="Main"> from the raw HTML, before any JavaScript runs.
function navHrefsFromHtml(html: string): string[] {
  const start = html.indexOf('aria-label="Main"');
  if (start === -1) return [];
  const end = html.indexOf("</nav>", start);
  const navHtml = html.slice(start, end === -1 ? undefined : end);
  return [...navHtml.matchAll(/href="([^"]*)"/g)].map((match) => match[1]);
}

test.describe("wide screens", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  for (const { path } of SITE_PAGES) {
    test(`AC2: menu has six links in order on ${path}`, async ({ page }) => {
      await openPage(page, path);
      if (path === HOME_PATH) await openMenu(page);

      await expectMenuLinksInOrder(page);
    });
  }

  test("AC2: menu has six links in order on the 404 page", async ({ page }) => {
    await openMissingPage(page, NOT_FOUND_PATHS[0]);

    await expectMenuLinksInOrder(page);
  });

  for (const { path, current } of SITE_PAGES) {
    if (current === undefined) continue;
    const expected = current ?? "no link";
    test(`AC2: menu marks ${expected} as the current page on ${path}`, async ({ page }) => {
      await openPage(page, path);
      if (path === HOME_PATH) await openMenu(page);

      const marked = mainNav(page).locator('[aria-current="page"]');
      if (current === null) {
        await expect(marked).toHaveCount(0);
      } else {
        await expect(marked).toHaveCount(1);
        await expect(marked).toHaveText(current);
      }
    });
  }

  for (const { path } of SITE_PAGES) {
    test(`AC2: menu links are in the server-rendered HTML of ${path}`, async ({ request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);

      expect(navHrefsFromHtml(await response.text())).toEqual(MENU_HREFS);
    });
  }

  test("Design: home shows only the name and the menu button", async ({ page }) => {
    await openPage(page, HOME_PATH);

    await expect(menuButton(page)).toBeVisible();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(mainNav(page)).toBeHidden();
  });

  for (const { path } of OTHER_PAGES) {
    test(`Design: ${path} shows the full menu without a menu button`, async ({ page }) => {
      await openPage(page, path);

      await expect(mainNav(page)).toBeVisible();
      await expect(menuButton(page)).toBeHidden();
    });
  }

  test("AC3: Tab reaches the menu links in order", async ({ page }) => {
    await openPage(page, ABOUT_PATH);

    for (const { name } of MENU_LINKS) {
      await tabTo(page, mainNav(page).getByRole("link", { name, exact: true }));
    }
  });

  test("AC3: home menu opens and its links work with only a keyboard", async ({ page }) => {
    await openPage(page, HOME_PATH);

    await tabTo(page, menuButton(page));
    await page.keyboard.press("Enter");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    await tabTo(page, mainNav(page).getByRole("link", { name: "About", exact: true }));
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(ABOUT_PATH);
  });
});

test.describe("small screens", { tag: PHONE_TAG }, () => {
  test.use({ viewport: VIEWPORTS.phone });

  for (const { path } of SITE_PAGES) {
    test(`Design: ${path} uses the menu button at 375px`, async ({ page }) => {
      await openPage(page, path);

      await expect(menuButton(page)).toBeVisible();
      await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
      await expect(mainNav(page)).toBeHidden();
    });
  }

  test("AC3: menu opens with Enter and with Space", async ({ page }) => {
    await openPage(page, ABOUT_PATH);
    const button = menuButton(page);

    await tabTo(page, button);
    await page.keyboard.press("Enter");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(mainNav(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Space");

    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(mainNav(page)).toBeVisible();
  });

  test("AC3: Escape closes the menu and returns focus to the menu button", async ({ page }) => {
    await openPage(page, ABOUT_PATH);
    const button = menuButton(page);
    await tabTo(page, button);
    await page.keyboard.press("Enter");
    await tabTo(page, mainNav(page).getByRole("link", { name: "Content", exact: true }));

    await page.keyboard.press("Escape");

    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(mainNav(page)).toBeHidden();
    await expect(button).toBeFocused();
  });

  test("AC3: focus stays inside the open menu", async ({ page }) => {
    await openPage(page, ABOUT_PATH);
    await tabTo(page, menuButton(page));
    await page.keyboard.press("Enter");
    await expect(mainNav(page)).toBeVisible();

    for (let presses = 0; presses < FOCUS_TRAP_PRESSES; presses++) {
      await page.keyboard.press(tabKey(page));
      const isInsideMenu = await page.evaluate(() => {
        const focused = document.activeElement;
        if (!focused) return false;
        const isToggle = focused.matches("button[aria-expanded]");
        return isToggle || focused.closest('nav[aria-label="Main"]') !== null;
      });
      expect(isInsideMenu, `focus after ${presses + 1} Tab presses`).toBe(true);
    }
  });

  test("AC3: a menu link opened with the keyboard closes the menu and loads the page", async ({
    page,
  }) => {
    await openPage(page, HOME_PATH);
    await tabTo(page, menuButton(page));
    await page.keyboard.press("Enter");
    await tabTo(page, mainNav(page).getByRole("link", { name: "About", exact: true }));

    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(ABOUT_PATH);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/about/i);
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect(mainNav(page)).toBeHidden();
  });

  test("Design: menu does not animate when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openPage(page, ABOUT_PATH);

    await openMenu(page);

    const longestSeconds = await mainNav(page).evaluate((nav) => {
      const toSeconds = (value: string) =>
        value.split(",").map((part) => {
          const trimmed = part.trim();
          const amount = parseFloat(trimmed);
          return trimmed.endsWith("ms") ? amount / 1000 : amount;
        });
      const ancestors: Element[] = [];
      for (let el = nav.parentElement; el; el = el.parentElement) ancestors.push(el);
      const elements = [nav, ...ancestors, ...nav.querySelectorAll("*")];
      return Math.max(
        ...elements.flatMap((el) => {
          const style = getComputedStyle(el);
          return [...toSeconds(style.transitionDuration), ...toSeconds(style.animationDuration)];
        }),
      );
    });
    expect(longestSeconds).toBeLessThanOrEqual(MAX_REDUCED_MOTION_SECONDS);
  });
});
