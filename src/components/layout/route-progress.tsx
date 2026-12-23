"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A thin bar at the top that starts when an internal link is clicked and
 * finishes when the new page is in. Gives instant feedback while the server works.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const search = useSearchParams();
  const [active, setActive] = useState(false);
  const [done, setDone] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const key = `${pathname}?${search?.toString() ?? ""}`;
  const lastKey = useRef(key);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto|tel):/.test(href)) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      window.clearTimeout(timer.current);
      setDone(false);
      setActive(true);
      // Never leave the bar hanging if the navigation is cancelled.
      timer.current = window.setTimeout(() => setActive(false), 15_000);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (lastKey.current === key) return;
    lastKey.current = key;
    window.clearTimeout(timer.current);
    setDone(true);
    timer.current = window.setTimeout(() => {
      setActive(false);
      setDone(false);
    }, 280);
  }, [key]);

  if (!active) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]"
    >
      <div
        className="h-full origin-left bg-primary"
        style={
          done
            ? { transform: "scaleX(1)", transition: "transform 200ms ease-out, opacity 200ms 80ms", opacity: 0 }
            : { animation: "route-progress 8s cubic-bezier(0.1, 0.6, 0.2, 1) forwards" }
        }
      />
    </div>
  );
}
