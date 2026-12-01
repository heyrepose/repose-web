import { useRef, type PointerEvent } from "react";

/** Horizontal travel, in pixels, before a touch counts as a swipe. */
const THRESHOLD = 40;

/**
 * Left/right swipe on touch screens. `onSwipe(1)` means "next".
 * Give the element `touch-pan-y` so vertical scrolling still works.
 */
export function useSwipe(onSwipe: (direction: -1 | 1) => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  return {
    handlers: {
      onPointerDown(e: PointerEvent) {
        swiped.current = false;
        start.current =
          e.pointerType === "mouse" ? null : { x: e.clientX, y: e.clientY };
      },
      onPointerUp(e: PointerEvent) {
        if (!start.current) return;
        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) < THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
        swiped.current = true;
        onSwipe(dx < 0 ? 1 : -1);
      },
      onPointerCancel() {
        start.current = null;
      },
    },
    /** True once if the last gesture was a swipe, so its click can be ignored. */
    consumeSwipe() {
      const was = swiped.current;
      swiped.current = false;
      return was;
    },
  };
}
