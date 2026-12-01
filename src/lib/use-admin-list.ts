"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiFetchWithMeta } from "./api-client";

export const ADMIN_PAGE_SIZE = 20;

/**
 * One page of a cursor-paginated admin list, with Previous and Next. Empty
 * filter values are left out, and changing a filter returns to the first page.
 */
export function useAdminList<T>(
  key: string,
  path: string,
  filters: Record<string, string | undefined> = {},
) {
  const params = new URLSearchParams({ limit: String(ADMIN_PAGE_SIZE) });
  for (const [name, value] of Object.entries(filters)) {
    if (value) params.set(name, value);
  }
  const query = params.toString();

  // The cursor that opened each page visited so far, for the current filters.
  const [trail, setTrail] = useState<{ query: string; cursors: string[] }>({
    query,
    cursors: [],
  });
  const cursors = trail.query === query ? trail.cursors : [];
  const cursor = cursors[cursors.length - 1];

  const result = useQuery({
    queryKey: [key, query, cursor ?? ""],
    queryFn: () =>
      apiFetchWithMeta<T[]>(
        `${path}?${query}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
      ),
    placeholderData: keepPreviousData,
  });

  const nextCursor = result.data?.meta?.nextCursor;
  return {
    rows: result.data?.data ?? [],
    counts: result.data?.meta?.counts,
    isLoading: result.isLoading,
    isRefreshing: result.isPlaceholderData,
    error: result.error,
    refetch: () => void result.refetch(),
    page: cursors.length + 1,
    hasPrevious: cursors.length > 0,
    hasNext: Boolean(nextCursor) && !result.isPlaceholderData,
    previous: () => setTrail({ query, cursors: cursors.slice(0, -1) }),
    next: () => {
      if (nextCursor) setTrail({ query, cursors: [...cursors, nextCursor] });
    },
  };
}
