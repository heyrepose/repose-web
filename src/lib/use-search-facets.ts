"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetchWithMeta } from "./api-client";
import { searchParamsFor } from "./filters";

export type FacetBucket = { value: string; count: number };

export type SearchFacets = {
  brand?: FacetBucket[];
  size?: FacetBucket[];
  condition?: FacetBucket[];
};

/**
 * The options a filter panel offers. Counted for the search words and category
 * only, so choosing one option doesn't hide the others.
 */
export function useSearchFacets({
  q,
  category,
  enabled = true,
}: {
  q?: string;
  category?: string;
  enabled?: boolean;
}) {
  const query = searchParamsFor({ category }, { q, limit: "1" }).toString();
  return useQuery({
    queryKey: ["search-facets", query],
    queryFn: async () => {
      const res = await apiFetchWithMeta<unknown[]>(`/search?${query}`, {
        skipAuth: true,
      });
      return (res.meta?.facets ?? {}) as SearchFacets;
    },
    enabled,
    staleTime: 60_000,
  });
}
