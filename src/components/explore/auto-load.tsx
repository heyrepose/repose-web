"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

/** After this many pages, loading waits for a tap so the footer stays reachable. */
const AUTO_PAGES = 4;

/** Fetches the next page as the visitor nears the end of the results. */
export function AutoLoad({
  shown,
  total,
  pages,
  hasMore,
  loading,
  failed,
  onMore,
}: {
  shown: number;
  total?: number;
  pages: number;
  hasMore: boolean;
  loading: boolean;
  failed: boolean;
  onMore: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const more = useRef(onMore);
  more.current = onMore;
  const automatic = hasMore && !loading && !failed && pages < AUTO_PAGES;

  useEffect(() => {
    const node = ref.current;
    if (!node || !automatic) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        more.current();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [automatic, pages]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-3 pt-4">
      {total ? (
        <p className="text-xs text-muted" role="status">
          Showing {shown} of {Math.max(total, shown)}
        </p>
      ) : null}
      {loading ? (
        <Spinner />
      ) : hasMore ? (
        <Button variant="outline" onClick={onMore}>
          {failed ? "Try again" : "Load more"}
        </Button>
      ) : null}
    </div>
  );
}
