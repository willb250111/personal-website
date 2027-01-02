import { expect, test, type Page } from "@playwright/test";

import { PHONE_TAG, VIEWPORTS, openPage, tabKey } from "../../e2e/helpers";
import {
  card,
  carousel,
  counter,
  expectSelected,
  frontSlide,
  nextButton,
  openCarousel,
  previousButton,
  slides,
  yearsNav,
} from "./carousel-page";
import {
  PUBLISHED,
  YEARS,
  counterText,
  firstOfYear,
  projectPath,
  publishedAt,
} from "./seed-projects";

const DRAG_PIXELS = 100;
const MAX_TAB_PRESSES = 30;

// Drags across the front slide. Negative moves left.
async function dragFrontSlide(page: Page, distance: number): Promise<void> {
  await frontSlide(page).hover();
  const box = await frontSlide(page).boundingBox();
  if (!box) throw new Error("The front slide has no box to drag");

  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + distance, y, { steps: 10 });
  await page.mouse.up();
}

// Tabs until focus is somewhere inside the carousel, as a keyboard user would.
async function tabIntoCarousel(page: Page): Promise<void> {
  const key = tabKey(page);
  for (let presses = 0; presses < MAX_TAB_PRESSES; presses++) {
    await page.keyboard.press(key);
    const isInside = await carousel(page).evaluate((el) => el.contains(document.activeElement));
    if (isInside) return;
  }
  throw new Error(`Nothing in the carousel took focus in ${MAX_TAB_PRESSES} Tab presses`);
}

test.describe("desktop", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  test("AC1: every published project is a slide, in sortOrder", async ({ page }) => {
    await openPage(page, "/content");

    await expect(carousel(page)).toHaveAttribute("aria-roledescription", "carousel");
    await expect(slides(page)).toHaveCount(PUBLISHED.length);
    for (const [index, project] of PUBLISHED.entries()) {
      await expect(slides(page).nth(index)).toHaveAttribute("aria-label", project.title);
    }
  });

  test("AC2: counter shows the real total", async ({ page }) => {
    await openPage(page, "/content");

    await expect(counter(page)).toContainText(counterText(1));
  });

  test("AC2: counter follows the front project after Next", async ({ page }) => {
    await openCarousel(page);

    await nextButton(page).click();

    await expect(counter(page)).toContainText(counterText(2));
  });

  test("AC3: Next and Previous buttons select the neighbouring project", async ({ page }) => {
    await openCarousel(page);
    await expectSelected(page, publishedAt(0));

    await nextButton(page).click();
    await expectSelected(page, publishedAt(1));
    await nextButton(page).click();
    await expectSelected(page, publishedAt(2));
    await previousButton(page).click();
    await expectSelected(page, publishedAt(1));
  });

  test("AC3: ArrowRight and ArrowLeft select while focus is in the carousel", async ({ page }) => {
    await openCarousel(page);
    await tabIntoCarousel(page);
    await expectSelected(page, publishedAt(0));

    await page.keyboard.press("ArrowRight");
    await expectSelected(page, publishedAt(1));
    await page.keyboard.press("ArrowRight");
    await expectSelected(page, publishedAt(2));
    await page.keyboard.press("ArrowLeft");
    await expectSelected(page, publishedAt(1));
  });

  test("AC3: clicking a slide selects it", async ({ page }) => {
    await openCarousel(page);
    const target = publishedAt(1);

    await carousel(page).getByRole("group", { name: target.title, exact: true }).click();

    await expectSelected(page, target);
  });

  test("AC3: dragging left selects the next project", async ({ page }) => {
    await openCarousel(page);

    await dragFrontSlide(page, -DRAG_PIXELS);

    await expectSelected(page, publishedAt(1));
  });

  test("AC3: dragging right selects the previous project", async ({ page }) => {
    await openCarousel(page, publishedAt(2));

    await dragFrontSlide(page, DRAG_PIXELS);

    await expectSelected(page, publishedAt(1));
  });

  test("AC3: a ?project= address starts on that project", async ({ page }) => {
    await openCarousel(page, publishedAt(4));

    await expectSelected(page, publishedAt(4));
    await expect(counter(page)).toContainText(counterText(5));
  });

  test("AC4: View Project on the card opens that project's page", async ({ page }) => {
    const project = publishedAt(1);
    await openCarousel(page, project);

    const link = card(page).getByRole("link", { name: "View Project" });
    await expect(link).toHaveAttribute("href", projectPath(project));
    await link.click();

    await expect(page).toHaveURL((url) => url.pathname === projectPath(project));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
  });

  test("AC7: there is one button for each year", async ({ page }) => {
    await openPage(page, "/content");

    const buttons = yearsNav(page).getByRole("button");
    await expect(buttons).toHaveCount(YEARS.length);
    for (const year of YEARS) {
      await expect(yearsNav(page).getByRole("button", { name: String(year) })).toBeVisible();
    }
  });

  for (const year of YEARS) {
    test(`AC7: choosing ${year} moves to that year's first project`, async ({ page }) => {
      // Start in another year, so the click has something to change.
      const start = PUBLISHED.find((project) => project.year !== year);
      await openCarousel(page, start);
      const button = yearsNav(page).getByRole("button", { name: String(year) });

      await button.click();

      await expectSelected(page, firstOfYear(year));
      await expect(button).toHaveAttribute("aria-current", "true");
      await expect(yearsNav(page).locator('[aria-current="true"]')).toHaveCount(1);
    });
  }

  test("AC7: the current year follows the front project", async ({ page }) => {
    await openCarousel(page);
    const current = yearsNav(page).locator('[aria-current="true"]');
    await expect(current).toHaveText(String(publishedAt(0).year));

    await nextButton(page).click();

    await expect(current).toHaveText(String(publishedAt(1).year));
  });

  test("AC8: every image on /content has alt text", async ({ page }) => {
    await openCarousel(page);

    const images = page.locator("img");
    await expect(images.first()).toBeAttached();
    const unnamed = await images.evaluateAll((found) =>
      found.filter((img) => !img.getAttribute("alt")?.trim()).map((img) => img.outerHTML),
    );
    expect(unnamed).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test.use({ viewport: VIEWPORTS.desktop });

  test("AC9: with reduced motion the front project changes without spinning", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openCarousel(page);
    const tray = page.locator("[data-carousel-tray]");
    await expect(tray).toHaveCSS("transform", "none");

    await nextButton(page).click();

    await expectSelected(page, publishedAt(1));
    await expect(tray).toHaveCSS("transform", "none");
  });

  // Without this, the test above would pass if the attribute sat on an element that never turns.
  test("AC9: without reduced motion the same tray element does turn", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openCarousel(page);

    await nextButton(page).click();

    await expectSelected(page, publishedAt(1));
    await expect(page.locator("[data-carousel-tray]")).not.toHaveCSS("transform", "none");
  });
});

test.describe("phone", () => {
  test.use({ viewport: VIEWPORTS.phone });

  test(`AC1: only the front slide shows, with the card below it ${PHONE_TAG}`, async ({ page }) => {
    await openCarousel(page);

    const visibleSlides = slides(page).filter({ visible: true });
    await expect(visibleSlides).toHaveCount(1);
    await expect(visibleSlides).toHaveAttribute("aria-label", publishedAt(0).title);
    await expect(card(page)).toBeVisible();
    await expect
      .poll(async () => {
        const slideBox = await frontSlide(page).boundingBox();
        const cardBox = await card(page).boundingBox();
        if (!slideBox || !cardBox) return null;
        // Whole pixels, to ignore sub-pixel rounding.
        return Math.round(cardBox.y) >= Math.round(slideBox.y + slideBox.height);
      })
      .toBe(true);
  });

  test(`AC3: swiping left on a phone selects the next project ${PHONE_TAG}`, async ({ page }) => {
    await openCarousel(page);

    await dragFrontSlide(page, -DRAG_PIXELS);

    await expectSelected(page, publishedAt(1));
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("AC1: without JavaScript every published project is linked, in order", async ({ page }) => {
    await openPage(page, "/content");

    const links = page.getByRole("main").getByRole("listitem").getByRole("link");
    await expect(links).toHaveCount(PUBLISHED.length);
    for (const [index, project] of PUBLISHED.entries()) {
      await expect(links.nth(index)).toHaveAttribute("href", projectPath(project));
      await expect(links.nth(index)).toContainText(project.title);
    }
  });
});
