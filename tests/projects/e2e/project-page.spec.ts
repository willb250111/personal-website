import { expect, test, type Locator, type Page } from "@playwright/test";

import { VIEWPORTS, openMissingPage, openPage } from "../../e2e/helpers";
import { card, openCarousel, slides } from "./carousel-page";
import {
  HIDDEN,
  PUBLISHED,
  WITHOUT_GITHUB,
  WITH_GITHUB,
  WITH_MOST_MEDIA,
  projectPath,
  publishedAt,
} from "./seed-projects";

test.use({ viewport: VIEWPORTS.desktop });

// The section that owns an h2 with this name.
function sectionNamed(page: Page, name: string): Locator {
  const heading = page.getByRole("heading", { level: 2, name, exact: true });
  return page.getByRole("main").locator("section").filter({ has: heading });
}

const githubLinks = (page: Page) => page.getByRole("link", { name: /github/i });

test("AC4: the project page shows the title, problem, solution and lessons", async ({ page }) => {
  const project = WITH_MOST_MEDIA;
  await openPage(page, projectPath(project));

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
  await expect(sectionNamed(page, "Problem")).toContainText(project.problem);
  await expect(sectionNamed(page, "Solution")).toContainText(project.solution);
  await expect(sectionNamed(page, "Lessons")).toContainText(project.lessons);
});

test("AC4: the project page lists the tech used", async ({ page }) => {
  await openPage(page, projectPath(WITH_MOST_MEDIA));

  const tech = sectionNamed(page, "Tech used");
  for (const item of WITH_MOST_MEDIA.techUsed ?? []) {
    await expect(tech).toContainText(item);
  }
});

test("AC4: the project page shows all of the project's media", async ({ page }) => {
  await openPage(page, projectPath(WITH_MOST_MEDIA));

  const media = sectionNamed(page, "Media");
  for (const { alt } of WITH_MOST_MEDIA.media ?? []) {
    await expect(media.getByRole("img", { name: alt, exact: true })).toBeVisible();
  }
});

test("AC4: the project page links back to the projects", async ({ page }) => {
  await openPage(page, projectPath(publishedAt(0)));

  await expect(page.getByRole("link", { name: "Back to projects" })).toHaveAttribute(
    "href",
    "/content",
  );
});

test("AC5: a hidden project is a 404 while a published one opens", async ({ page }) => {
  // The published page first: a 404 for every slug would prove nothing.
  await openPage(page, projectPath(publishedAt(0)));

  await openMissingPage(page, projectPath(HIDDEN));
  await expect(page.getByText(HIDDEN.title)).toHaveCount(0);
});

test("AC5: a hidden project has no slide in the carousel", async ({ page }) => {
  await openPage(page, "/content");

  await expect(slides(page)).toHaveCount(PUBLISHED.length);
  await expect(page.getByRole("group", { name: HIDDEN.title, exact: true })).toHaveCount(0);
});

test("AC5: a hidden project is absent from the page source", async ({ request }) => {
  const response = await request.get("/content");
  expect(response.status()).toBe(200);
  const html = await response.text();

  // The published projects must be there, or their absence proves nothing.
  for (const project of PUBLISHED) {
    expect(html).toContain(project.title);
  }
  expect(html).not.toContain(HIDDEN.title);
  expect(html).not.toContain(HIDDEN.slug);
  expect(html).not.toContain(HIDDEN.summary);
});

test("AC6: the card has no GitHub link for a project without one", async ({ page }) => {
  await openCarousel(page, WITHOUT_GITHUB);

  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText(WITHOUT_GITHUB.title);
  await expect(card(page).getByRole("link", { name: "View Project" })).toBeVisible();
  await expect(githubLinks(page)).toHaveCount(0);
});

test("AC6: the card links to GitHub for a project with a link", async ({ page }) => {
  await openCarousel(page, WITH_GITHUB);

  await expect(card(page).getByRole("link", { name: "GitHub", exact: true })).toHaveAttribute(
    "href",
    String(WITH_GITHUB.githubUrl),
  );
});

test("AC6: the project page has no GitHub link for a project without one", async ({ page }) => {
  await openPage(page, projectPath(WITHOUT_GITHUB));

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(WITHOUT_GITHUB.title);
  await expect(githubLinks(page)).toHaveCount(0);
});

test("AC6: the project page links to GitHub for a project with a link", async ({ page }) => {
  await openPage(page, projectPath(WITH_GITHUB));

  await expect(page.getByRole("link", { name: "GitHub", exact: true })).toHaveAttribute(
    "href",
    String(WITH_GITHUB.githubUrl),
  );
});

test("AC8: every image on a project page has alt text", async ({ page }) => {
  await openPage(page, projectPath(WITH_MOST_MEDIA));

  const images = page.locator("img");
  await expect(sectionNamed(page, "Media").locator("img")).toHaveCount(
    WITH_MOST_MEDIA.media?.length ?? 0,
  );
  const unnamed = await images.evaluateAll((found) =>
    found.filter((img) => !img.getAttribute("alt")?.trim()).map((img) => img.outerHTML),
  );
  expect(unnamed).toEqual([]);
});
