// The single agreed menu, in order (docs/site-map.md).
export const MENU_LINKS = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Content", href: "/content" },
  { name: "Review", href: "/review" },
  { name: "Ask Will", href: "/ask-will" },
  { name: "Contact", href: "/contact" },
] as const;

export type MenuLinkName = (typeof MENU_LINKS)[number]["name"];
