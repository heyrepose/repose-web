"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { NoResults } from "@/components/filters/no-results";
import { searchParamsFor, type FilterState } from "@/lib/filters";

/** Empty state for a category page whose filters match nothing. */
export function CategoryNoResults({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sort = searchParams.get("sort") ?? undefined;

  const filters: FilterState = {
    category: slug,
    brand: searchParams.get("brand") ?? undefined,
    size: searchParams.get("size") ?? undefined,
    minPrice: searchParams.get("minPrice") ?? undefined,
    maxPrice: searchParams.get("maxPrice") ?? undefined,
    condition: searchParams.get("condition") ?? undefined,
  };

  return (
    <NoResults
      filters={filters}
      lockedCategory
      onChange={(next) => {
        const qs = searchParamsFor(
          { ...next.filters, category: undefined },
          { sort },
        ).toString();
        router.push(`/category/${slug}${qs ? `?${qs}` : ""}`);
      }}
    />
  );
}
