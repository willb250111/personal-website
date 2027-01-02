import { useState } from "react";

export type CarouselState = {
  index: number;
  // Keeps counting past 360, so the tray never turns back the long way.
  angle: number;
  // How many turns have been made, and how far the last one went.
  turn: number;
  delta: number;
};

function wrap(index: number, count: number): number {
  return ((index % count) + count) % count;
}

function shortestDelta(distance: number, count: number): number {
  const forward = wrap(distance, count);
  return forward > count / 2 ? forward - count : forward;
}

function turned(state: CarouselState, delta: number, count: number): CarouselState {
  if (delta === 0) return state;
  return {
    index: wrap(state.index + delta, count),
    angle: state.angle - (delta * 360) / count,
    turn: state.turn + 1,
    delta,
  };
}

export function useCarousel(count: number, startIndex: number) {
  const [state, setState] = useState<CarouselState>(() => ({
    index: startIndex,
    angle: (-startIndex * 360) / count,
    turn: 0,
    delta: 0,
  }));

  const turnBy = (delta: number) => setState((now) => turned(now, delta, count));
  const goTo = (target: number) =>
    setState((now) => turned(now, shortestDelta(target - now.index, count), count));

  return { ...state, turnBy, goTo };
}
