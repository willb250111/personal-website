"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import { WIDE_SCREEN_QUERY } from "./constants";

type MenuToggleProps = {
  variant: "responsive" | "button";
  children: ReactNode;
};

const OVERLAY_CLASSES =
  "fixed inset-0 z-40 flex overflow-y-auto bg-(--menu-background) px-6 py-20";

// Keeps Tab and Shift+Tab cycling through the given elements.
function cycleFocus(event: KeyboardEvent, items: HTMLElement[]) {
  const step = event.shiftKey ? -1 : 1;
  const index = items.indexOf(document.activeElement as HTMLElement);
  const start = index === -1 && event.shiftKey ? 0 : index;
  event.preventDefault();
  items[(start + step + items.length) % items.length]?.focus();
}

export function MenuToggle({ variant, children }: MenuToggleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isResponsive = variant === "responsive";

  // Next hides old pages instead of unmounting them, so close before being hidden.
  useLayoutEffect(() => () => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      const button = buttonRef.current;
      const panel = panelRef.current;
      if (!button || !panel) return;

      if (event.key === "Escape") {
        setIsOpen(false);
        button.focus();
      } else if (event.key === "Tab") {
        cycleFocus(event, [button, ...panel.querySelectorAll<HTMLElement>("a[href]")]);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Widening past the breakpoint removes the button, so the overlay must close too.
  useEffect(() => {
    if (!isOpen || !isResponsive || typeof window.matchMedia !== "function") return;

    const wideScreen = window.matchMedia(WIDE_SCREEN_QUERY);
    function handleChange(event: MediaQueryListEvent) {
      if (event.matches) setIsOpen(false);
    }

    wideScreen.addEventListener("change", handleChange);
    return () => wideScreen.removeEventListener("change", handleChange);
  }, [isOpen, isResponsive]);

  function handlePanelClick(event: MouseEvent<HTMLDivElement>) {
    // A modified click opens a new tab, so this page's menu stays open.
    const isModified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!isModified && (event.target as Element).closest("a")) setIsOpen(false);
  }

  const panelClasses = [
    isOpen ? OVERLAY_CLASSES : "hidden",
    isResponsive ? "md:static md:block md:overflow-visible md:bg-transparent md:p-0" : "",
  ].join(" ");

  return (
    <div className="contents">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className={`fixed top-4 right-4 z-50 min-h-11 cursor-pointer rounded-full border border-current bg-(--menu-background) px-5 ${
          isResponsive ? "md:hidden" : ""
        }`}
      >
        Menu
      </button>
      <div ref={panelRef} id={panelId} onClick={handlePanelClick} className={panelClasses}>
        {children}
      </div>
    </div>
  );
}
