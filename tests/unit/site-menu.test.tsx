import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";

import { MENU_LINKS } from "@/components/menu/menu-links";
import { SiteMenu } from "@/components/menu/site-menu";

const AGREED_MENU = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Content", href: "/content" },
  { name: "Review", href: "/review" },
  { name: "Ask Will", href: "/ask-will" },
  { name: "Contact", href: "/contact" },
];

// The nav may be hidden with CSS or the hidden attribute when closed,
// so queries include hidden elements.
function menuLinks() {
  const nav = screen.getByRole("navigation", { name: "Main", hidden: true });
  return within(nav).getAllByRole("link", { hidden: true });
}

describe("MENU_LINKS", () => {
  test("AC2: lists the six agreed links in order", () => {
    expect(MENU_LINKS.map(({ name, href }) => ({ name, href }))).toEqual(AGREED_MENU);
  });
});

describe("SiteMenu", () => {
  test("AC2: renders the six links in order inside the Main navigation", () => {
    render(<SiteMenu current="About" />);

    const links = menuLinks();

    expect(links.map((link) => link.textContent)).toEqual(AGREED_MENU.map((l) => l.name));
    expect(links.map((link) => link.getAttribute("href"))).toEqual(AGREED_MENU.map((l) => l.href));
  });

  test("AC2: marks only the current page's link", () => {
    render(<SiteMenu current="Contact" />);

    const marked = menuLinks().filter((link) => link.getAttribute("aria-current") === "page");

    expect(marked.map((link) => link.textContent)).toEqual(["Contact"]);
  });

  test("AC2: marks no link when the page is not in the menu", () => {
    render(<SiteMenu />);

    const marked = menuLinks().filter((link) => link.hasAttribute("aria-current"));

    expect(marked).toEqual([]);
  });

  test("AC3: the menu button starts closed and toggles aria-expanded", () => {
    render(<SiteMenu variant="button" current="Home" />);
    const button = screen.getByRole("button", { name: /menu/i });
    expect(button.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("true");
  });

  test("AC3: Escape closes the open menu and returns focus to the button", () => {
    render(<SiteMenu variant="button" current="Home" />);
    const button = screen.getByRole("button", { name: /menu/i });
    fireEvent.click(button);

    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});
