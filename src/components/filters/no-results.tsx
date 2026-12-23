"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { TrendingRail } from "@/components/product/recommendation-rails";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { apiFetchWithMeta } from "@/lib/api-client";
import { SaveSearchButton } from "@/components/filters/save-search-button";
import { filterChips, searchParamsFor, type FilterState } from "@/lib/filters";

type Props = {
  q?: string;
  filters: FilterState;
  onChange: (next: { q?: string; filters: FilterState }) => void;
  categories?: Array<{ slug: string; name: string }>;
  /** Set on a category page, where the category can't be removed. */
  lockedCategory?: boolean;
};

/**
 * Shown when nothing matches. Offers only the changes that actually find
 * something, with the number of pieces each one would show.
 */
export function NoResults({
  q,
  filters,
  onChange,
  categories = [],
  lockedCategory,
}: Props) {
  const nameOf = (slug: string) =>
    categories.find((c) => c.slug === slug)?.name ?? slug;

  const options = filterChips(
    filters,
    lockedCategory ? undefined : nameOf,
  ).map((chip) => ({
    id: chip.id,
    label: `Remove ${chip.label}`,
    q,
    filters: chip.without,
  }));
  // Dropping the search words is another way out, if filters would remain.
  if (q && options.length) {
    options.push({ id: "q", label: `Remove “${q}”`, q: "", filters });
  }

  const counts = useQueries({
    queries: options.map((option) => {
      const qs = searchParamsFor(option.filters, {
        q: option.q,
        limit: "1",
      }).toString();
      return {
        queryKey: ["search-count", qs],
        queryFn: async () => {
          const res = await apiFetchWithMeta<unknown[]>(`/search?${qs}`, {
            skipAuth: true,
          });
          return Number(res.meta?.resultCount ?? 0);
        },
        staleTime: 60_000,
      };
    }),
  });

  const useful = options
    .map((option, i) => ({ ...option, count: counts[i]?.data ?? 0 }))
    .filter((option) => option.count > 0);

  const clearAll = () =>
    onChange({
      q: "",
      filters: lockedCategory ? { category: filters.category } : {},
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="rounded-card border border-card-border bg-surface">
        <EmptyState
          className="py-8"
          icon={<SearchX className="h-6 w-6" />}
          title="No matches"
          description={
            q
              ? `Nothing for “${q}”${filterChips(filters).length ? " with these filters" : ""}. Check the spelling or try a broader word.`
              : "No listings match these filters."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="outline" onClick={clearAll}>
                Clear all
              </Button>
              <SaveSearchButton q={q} filters={filters} variant="primary" />
            </div>
          }
        />
        {useful.length ? (
          <div className="flex flex-col items-center gap-2 border-t border-card-border px-4 py-4">
            <p className="text-sm font-semibold">Try one of these</p>
            <div className="flex flex-wrap justify-center gap-2">
              {useful.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() =>
                    onChange({ q: option.q, filters: option.filters })
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-pill border border-card-border bg-surface px-4 text-sm font-medium text-primary hover:border-primary hover:bg-accent-soft"
                >
                  {option.label}
                  <span className="text-xs tabular-nums text-muted">
                    {option.count} {option.count === 1 ? "piece" : "pieces"}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {categories.length ? (
          <div className="flex flex-wrap items-center justify-center gap-x-4 border-t border-card-border px-4 py-3 text-sm">
            <span className="text-muted">Browse</span>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/category/${c.slug}`}
                className="inline-flex min-h-[44px] items-center font-semibold text-primary hover:underline"
              >
                {c.name}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
      <TrendingRail title="Trending instead" />
    </div>
  );
}
