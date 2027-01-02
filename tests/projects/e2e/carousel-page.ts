// Finds the parts of /content by the names in docs/design/content.md section 11.
import { expect, type Locator, type Page } from "@playwright/test";

import { openPage } from "../../e2e/helpers";
import type { SeedProject } from "./seed-projects";

const SLIDE = '[role="group"][aria-roledescription="slide"]';

export function carousel(page: Page): Locator {
  return page.getByRole("region", { name: "Projects", exact: true });
}

export function slides(page: Page): Locator {
  return carousel(page).locator(SLIDE);
}

export function frontSlide(page: Page): Locator {
  return carousel(page).locator(`${SLIDE}[aria-current="true"]`);
}

export function card(page: Page): Locator {
  return page.getByRole("article", { name: "Selected project" });
}

export function nextButton(page: Page): Locator {
  return page.getByRole("button", { name: "Next project" });
}

export function previousButton(page: Page): Locator {
  return page.getByRole("button", { name: "Previous project" });
}

export function yearsNav(page: Page): Locator {
  return page.getByRole("navigation", { name: "Years" });
}

export function counter(page: Page): Locator {
  return page.locator('[aria-live="polite"]').filter({ hasText: /\d{2} \/ \d{2}/ });
}

// The front slide, the card and the address must all agree.
export async function expectSelected(page: Page, project: SeedProject): Promise<void> {
  await expect(frontSlide(page)).toHaveCount(1);
  await expect(frontSlide(page)).toHaveAttribute("aria-label", project.title);
  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText(project.title);
  await expect(page).toHaveURL((url) => url.searchParams.get("project") === project.slug);
}

export async function openCarousel(page: Page, project?: SeedProject): Promise<void> {
  await openPage(page, project ? `/content?project=${project.slug}` : "/content");
  await expect(frontSlide(page)).toBeVisible();
  // Input sent before React has hydrated is lost, and the page has no "ready" marker.
  await page.waitForLoadState("networkidle");
}
