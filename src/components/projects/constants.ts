// Final values from docs/design/content.md.
export const TURN_MS = 700;
export const CARD_MS = 350;
export const GLOW_MS = 300;
// The front slide starts glowing this far through a turn.
export const GLOW_AT = 0.85;
export const BLUR_FROM_STEPS = 3;
export const DRAG_DEG_PER_PX = 0.35;
export const SWIPE_PX = 60;
export const CLICK_SLOP_PX = 5;
export const HUE_STEP = 47;
// Slides this close to the first front one load their cover at once: five in all.
export const EAGER_DISTANCE = 2;
// Must match the flat-layout media query in carousel.module.css.
export const FLAT_QUERY = "(max-width: 767px), (prefers-reduced-motion: reduce)";
