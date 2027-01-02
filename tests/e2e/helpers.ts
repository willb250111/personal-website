import { expect, type Locator, type Page } from "@playwright/test";

import { seedProjects } from "../../src/db/seed-data.ts";

// Spec 01 acceptance criteria use these three widths.
export const VIEWPORTS = {
  phone: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
} as const;

// Tests at this width also run in WebKit (see playwright.config.ts).
export const PHONE_TAG = "@375";

// The single agreed menu, in order (docs/site-map.md).
export const MENU_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Content", href: "/content" },
  { name: "Review", href: "/review" },
  { name: "Ask Will", href: "/ask-will" },
  { name: "Contact", href: "/contact" },
] as const;

// Spec 02 replaced the placeholder project with the database. Use the first
// published seed project, so these spec 01 checks still cover a project page.
const firstPublishedSeed = seedProjects
  .filter((project) => project.status === "published")
  .toSorted((a, b) => a.sortOrder - b.sortOrder)[0];
if (!firstPublishedSeed) throw new Error("The seed data has no published project.");
export const SAMPLE_PROJECT_PATH = `/content/${firstPublishedSeed.slug}`;

type SitePage = {
  path: string;
  heading: RegExp;
  // Menu link marked as current. null: none. undefined: not checked.
  current?: (typeof MENU_LINKS)[number]["name"] | null;
};

// Every page in docs/site-map.md except /admin.
export const SITE_PAGES: readonly SitePage[] = [
  { path: "/", heading: /william brown/i, current: "Home" },
  { path: "/about", heading: /about/i, current: "About" },
  { path: "/content", heading: /content/i, current: "Content" },
  { path: SAMPLE_PROJECT_PATH, heading: /\S/ },
  { path: "/contact", heading: /contact/i, current: "Contact" },
  { path: "/review", heading: /review/i, current: "Review" },
  { path: "/ask-will", heading: /ask will/i, current: "Ask Will" },
  { path: "/privacy", heading: /privacy/i, current: null },
];

export const NOT_FOUND_PATHS = [
  "/this-page-does-not-exist",
  "/content/not-a-real-project",
  // The spec 01 placeholder project, gone since spec 02.
  "/content/sample-project",
] as const;

export const HOME_PATH = "/";

// Our own 404 wording. Next's default page says "404" and has no home link.
export const NOT_FOUND_HEADING = /page not found/i;
export const BACK_HOME_LINK_NAME = /home/i;

const OK_STATUS = 200;
const NOT_FOUND_STATUS = 404;
const MAX_TAB_PRESSES = 30;

export function mainNav(page: Page): Locator {
  return page.getByRole("navigation", { name: "Main" });
}

// One toggle button, which stays in place while the menu is open.
export function menuButton(page: Page): Locator {
  return page.getByRole("button", { name: /menu/i });
}

export async function openPage(page: Page, path: string): Promise<void> {
  const response = await page.goto(path);
  expect(response?.status(), `status of ${path}`).toBe(OK_STATUS);
}

export async function openMissingPage(page: Page, path: string): Promise<void> {
  const response = await page.goto(path);
  expect(response?.status(), `status of ${path}`).toBe(NOT_FOUND_STATUS);
}

export async function openMenu(page: Page): Promise<void> {
  const button = menuButton(page);
  await expect(button).toBeVisible();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(mainNav(page)).toBeVisible();
}

// WebKit on macOS follows Safari's default setting, where Tab only reaches text
// fields. Safari keyboard users press Option+Tab to reach buttons and links, so
// we do the same there. It's a browser setting, not a fault in the site.
// Every other browser and platform uses plain Tab.
export function tabKey(page: Page): string {
  const browserName = page.context().browser()?.browserType().name();
  const isMacWebKit = process.platform === "darwin" && browserName === "webkit";
  return isMacWebKit ? "Alt+Tab" : "Tab";
}

// Presses Tab until the target has focus, as a keyboard user would.
export async function tabTo(page: Page, target: Locator): Promise<void> {
  await expect(target).toBeVisible();
  const key = tabKey(page);
  for (let presses = 0; presses < MAX_TAB_PRESSES; presses++) {
    await page.keyboard.press(key);
    const isFocused = await target.evaluate((el) => el === document.activeElement);
    if (isFocused) return;
  }
  throw new Error(`Could not reach the target with ${MAX_TAB_PRESSES} Tab presses`);
}
