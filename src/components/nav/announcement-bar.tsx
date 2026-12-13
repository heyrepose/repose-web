"use client";

import { useEffect, useState } from "react";

const PREFIX = "Pre-loved fashion in the UAE · Protected payments ·";

// Only this last part of the sentence rolls.
const MESSAGES = [
  "New arrivals daily",
  "Authentic designer pieces",
  "Free to list",
  "Sell your closet in minutes",
];

const ROW = 28; // px — matches h-7

/** Thin top strip whose messages roll upward one after another. */
export function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setInterval(() => {
      setAnimate(true);
      setIndex((i) => i + 1);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  // The first message is repeated at the end so the loop never jumps visibly.
  const rows = [...MESSAGES, MESSAGES[0]];

  return (
    <div
      className="flex h-7 items-center justify-center gap-1.5 whitespace-nowrap bg-primary px-4 text-[10px] tracking-wide text-white md:text-[11px]"
      aria-label={`${PREFIX} ${MESSAGES[0]}`}
    >
      <span aria-hidden className="truncate">
        {PREFIX}
      </span>
      <span aria-hidden className="h-7 overflow-hidden">
        <span
          className={
            animate
              ? "block transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "block"
          }
          style={{ transform: `translateY(-${index * ROW}px)` }}
          onTransitionEnd={() => {
            if (index >= MESSAGES.length) {
              setAnimate(false);
              setIndex(0);
            }
          }}
        >
          {rows.map((m, i) => (
            <span key={i} className="flex h-7 items-center font-semibold">
              {m}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}
