import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

import { CLICK_SLOP_PX, DRAG_DEG_PER_PX, FLAT_QUERY, SWIPE_PX } from "./constants";

type DragOptions = {
  count: number;
  angle: number;
  trayRef: RefObject<HTMLDivElement | null>;
  turnBy: (delta: number) => void;
};

// How many slides a release moves. Dragging left selects the next project.
function releaseDelta(dx: number, count: number, isFlat: boolean): number {
  const slides = isFlat ? 0 : Math.round((-dx * DRAG_DEG_PER_PX * count) / 360);
  if (slides !== 0 || Math.abs(dx) < SWIPE_PX) return slides;
  return dx < 0 ? 1 : -1;
}

// Moves the tray through a CSS variable, so no React state changes while dragging.
export function useDrag({ count, angle, trayRef, turnBy }: DragOptions) {
  const dragged = useRef(false);
  const listeners = useRef<AbortController | null>(null);

  useEffect(() => () => listeners.current?.abort(), []);

  function onPointerDown(down: ReactPointerEvent<HTMLDivElement>) {
    const stage = down.currentTarget;
    const tray = trayRef.current;
    dragged.current = false;
    listeners.current?.abort();
    if (!tray || count < 2 || down.button !== 0) return;

    const controller = new AbortController();
    const { signal } = controller;
    listeners.current = controller;
    const isFlat = window.matchMedia(FLAT_QUERY).matches;
    const setAngle = (value: number) => tray.style.setProperty("--angle", `${value}deg`);

    function move(event: PointerEvent) {
      if (event.pointerId !== down.pointerId) return;
      const dx = event.clientX - down.clientX;
      if (!dragged.current && Math.abs(dx) > CLICK_SLOP_PX) {
        dragged.current = true;
        stage.dataset.dragging = "true";
        stage.setPointerCapture(event.pointerId);
      }
      if (dragged.current && !isFlat) setAngle(angle + dx * DRAG_DEG_PER_PX);
    }

    function end(event: PointerEvent) {
      if (event.pointerId !== down.pointerId) return;
      controller.abort();
      delete stage.dataset.dragging;
      if (!dragged.current) return;
      // The click that follows a drag is ignored; later clicks are not.
      setTimeout(() => (dragged.current = false), 0);
      const isCancelled = event.type === "pointercancel";
      const delta = isCancelled ? 0 : releaseDelta(event.clientX - down.clientX, count, isFlat);
      if (delta === 0) setAngle(angle);
      else turnBy(delta);
    }

    window.addEventListener("pointermove", move, { signal });
    window.addEventListener("pointerup", end, { signal });
    window.addEventListener("pointercancel", end, { signal });
  }

  return { onPointerDown, wasDragged: () => dragged.current };
}
