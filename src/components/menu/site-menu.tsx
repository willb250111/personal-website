import Link from "next/link";

import { OPEN_MOTION_CLASSES } from "./constants";
import { MENU_LINKS, type MenuLinkName } from "./menu-links";
import { MenuToggle } from "./menu-toggle";

type SiteMenuProps = {
  current?: MenuLinkName;
  variant?: "responsive" | "button";
};

export function SiteMenu({ current, variant = "responsive" }: SiteMenuProps) {
  // In the full-width menu the links sit in a row. In the overlay they stack.
  const isResponsive = variant === "responsive";
  // The full-width menu is always on screen, so it doesn't slide in on load.
  const wideNavClasses = isResponsive ? "md:m-0 md:w-full md:starting:translate-y-0" : "";
  const wideListClasses = isResponsive
    ? "md:flex-row md:flex-wrap md:justify-center md:gap-x-8 md:p-6 md:text-base"
    : "";

  return (
    <MenuToggle variant={variant}>
      {/* m-auto centres the list and still lets a short screen scroll to its top. */}
      <nav aria-label="Main" className={`m-auto ${OPEN_MOTION_CLASSES} ${wideNavClasses}`}>
        <ul className={`flex flex-col items-center gap-2 text-2xl ${wideListClasses}`}>
          {MENU_LINKS.map(({ name, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={name === current ? "page" : undefined}
                className="block px-2 py-2 underline-offset-8 hover:underline aria-[current=page]:underline"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </MenuToggle>
  );
}
