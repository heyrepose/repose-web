"use client";

import { useEffect, useMemo, useState } from "react";

const COLORS = ["#264A2E", "#D6E4DA", "#F3EBDE", "#FFFFFF", "#264A2E"];

/**
 * A one-time burst of paper bits for a happy moment. Brand colours only, a few dozen
 * elements, transform and opacity only, and it removes itself afterwards.
 */
export function Confetti({
  pieces = 28,
  onceKey,
}: {
  pieces?: number;
  /** Plays once per browser tab for this key, so a page refresh does not repeat it. */
  onceKey?: string;
}) {
  const [alive, setAlive] = useState(true);

  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (i / pieces) * Math.PI * 2 + Math.random() * 0.6;
        const power = 90 + Math.random() * 150;
        return {
          dx: Math.cos(angle) * power,
          dy: Math.sin(angle) * power * 0.7 + 120 + Math.random() * 90,
          rot: (Math.random() - 0.5) * 900,
          color: COLORS[i % COLORS.length],
          delay: Math.random() * 120,
          size: 6 + Math.random() * 5,
          round: i % 3 === 0,
        };
      }),
    [pieces],
  );

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setAlive(false);
      return;
    }
    if (onceKey) {
      const key = `repose:confetti:${onceKey}`;
      try {
        if (sessionStorage.getItem(key)) {
          setAlive(false);
          return;
        }
        sessionStorage.setItem(key, "1");
      } catch {
        /* storage unavailable: just play it */
      }
    }
    const t = window.setTimeout(() => setAlive(false), 2000);
    return () => window.clearTimeout(t);
  }, [onceKey]);

  if (!alive) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75] overflow-hidden"
    >
      <div className="absolute left-1/2 top-[38%]">
        {bits.map((b, i) => (
          <span
            key={i}
            className="absolute block border border-primary/20"
            style={
              {
                width: b.size,
                height: b.size * (b.round ? 1 : 0.6),
                borderRadius: b.round ? "9999px" : "2px",
                backgroundColor: b.color,
                "--dx": `${b.dx}px`,
                "--dy": `${b.dy}px`,
                "--rot": `${b.rot}deg`,
                animation: `confetti-fall 1500ms cubic-bezier(0.2, 0.7, 0.3, 1) ${b.delay}ms forwards`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
