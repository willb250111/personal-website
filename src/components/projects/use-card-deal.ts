import { useEffect, useState } from "react";

import { BLUR_FROM_STEPS, CARD_MS, FLAT_QUERY, GLOW_AT, TURN_MS } from "./constants";
import type { CarouselState } from "./use-carousel";

// Times what follows a turn: the card swaps halfway through, then the front slide lights up.
export function useCardDeal({ index, turn, delta }: CarouselState) {
  const [shownIndex, setShownIndex] = useState(index);
  const [litIndex, setLitIndex] = useState(index);
  const [isOut, setIsOut] = useState(false);
  const [sharpTurn, setSharpTurn] = useState(turn);

  useEffect(() => {
    if (turn === 0) return;
    const turnMs = window.matchMedia(FLAT_QUERY).matches ? 0 : TURN_MS;
    // A new turn cancels these, so a redirected turn never shows a stale card.
    const timers = [
      setTimeout(() => setIsOut(true), Math.max(0, turnMs / 2 - CARD_MS / 2)),
      setTimeout(() => {
        setShownIndex(index);
        setIsOut(false);
        setSharpTurn(turn);
      }, turnMs / 2),
      setTimeout(() => setLitIndex(index), turnMs * GLOW_AT),
    ];
    return () => timers.forEach(clearTimeout);
  }, [index, turn]);

  return {
    shownIndex,
    isOut,
    litIndex: litIndex === index ? litIndex : null,
    isBlurring: Math.abs(delta) >= BLUR_FROM_STEPS && sharpTurn !== turn,
  };
}
