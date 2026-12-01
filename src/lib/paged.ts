"use client";

import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import { apiFetchWithMeta, type ApiFetchOptions } from "./api-client";

/**
 * A cursor-paginated list endpoint. `path` already carries its own query string
 * (e.g. `/orders?role=buyer&limit=20`). Items from every loaded page are flattened.
 */
export function usePagedList<T>(
  queryKey: QueryKey,
  path: string,
  options: { enabled?: boolean; init?: ApiFetchOptions } = {},
) {
  const query = useInfiniteQuery({
    // The suffix keeps this cache entry apart from non-paged queries on the same key.
    queryKey: [...queryKey, "paged"],
    enabled: options.enabled,
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const cursor = pageParam
        ? `${path.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(pageParam)}`
        : "";
      return apiFetchWithMeta<T[]>(`${path}${cursor}`, options.init);
    },
    getNextPageParam: (last) => last.meta?.nextCursor || undefined,
  });

  return {
    items: query.data?.pages.flatMap((page) => page.data ?? []) ?? [],
    /** Meta of the first page (unread count, result count, facets). */
    meta: query.data?.pages[0]?.meta,
    isLoading: query.isLoading,
    error: query.error,
    refetch: () => void query.refetch(),
    hasNextPage: Boolean(query.hasNextPage),
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: () => void query.fetchNextPage(),
  };
}
