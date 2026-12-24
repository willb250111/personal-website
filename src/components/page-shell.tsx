import type { ReactNode } from "react";

import type { MenuLinkName } from "@/components/menu/menu-links";
import { SiteMenu } from "@/components/menu/site-menu";

type PageShellProps = {
  theme: "about" | "content" | "contact" | "neutral";
  heading: string;
  current?: MenuLinkName;
  children?: ReactNode;
};

export function PageShell({ theme, heading, current, children }: PageShellProps) {
  return (
    <div data-theme={theme}>
      <SiteMenu current={current} />
      {/* The top padding keeps the heading below the fixed Menu button on small screens. */}
      <main className="px-6 pt-20 pb-12 text-center md:pt-8">
        <h1 className="text-4xl">{heading}</h1>
        {children}
      </main>
    </div>
  );
}
