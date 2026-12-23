"use client";

import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import type { ProductCardItem } from "@repose/api-types";
import { apiFetchWithMeta, ApiError, apiFetch } from "@/lib/api-client";
import { AutoLoad } from "@/components/explore/auto-load";
import { Discovery } from "@/components/explore/discovery";
import { ProductGrid } from "@/components/product/product-grid";
import { FilterChips } from "@/components/filters/filter-chips";
import { FilterSections } from "@/components/filters/filter-sections";
import { SaveSearchButton } from "@/components/filters/save-search-button";
import { NoResults } from "@/components/filters/no-results";
import { SearchBox } from "@/components/search/search-box";
import {
  FilterDrawer,
  type FilterState,
} from "@/components/filters/filter-drawer";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { GridSkeleton, LoadError, PageLoader } from "@/components/ui/loading";
import { useSearchFacets } from "@/lib/use-search-facets";
import { cn } from "@/lib/utils";

function SearchInner() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const qParam = searchParams.get("q")?.trim() ?? "";
  // empty browse → newest; keyword search → relevance unless user set sort
  const sortParam =
    searchParams.get("sort") ?? (qParam ? "relevance" : "newest");
  const categoryParam = searchParams.get("category") ?? undefined;
  const brandParam = searchParams.get("brand") ?? undefined;
  const sizeParam = searchParams.get("size") ?? undefined;
  const minPriceParam = searchParams.get("minPrice") ?? undefined;
  const maxPriceParam = searchParams.get("maxPrice") ?? undefined;
  const conditionParam = searchParams.get("condition") ?? undefined;

  const filtersFromUrl: FilterState = useMemo(
    () => ({
      category: categoryParam,
      brand: brandParam,
      size: sizeParam,
      minPrice: minPriceParam,
      maxPrice: maxPriceParam,
      condition: conditionParam,
    }),
    [
      categoryParam,
      brandParam,
      sizeParam,
      minPriceParam,
      maxPriceParam,
      conditionParam,
    ],
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);

  const { data: facets } = useSearchFacets({
    q: qParam || undefined,
    category: categoryParam,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () =>
      apiFetch<Array<{ id: string; name: string; slug: string }>>(
        "/categories",
        { skipAuth: true },
      ),
    staleTime: 5 * 60_000,
  });

  const activeCategories = useMemo(
    () => (categories ?? []).filter((c) => c.slug !== "kids"),
    [categories],
  );

  const categoryName = (slug?: string) =>
    activeCategories.find((c) => c.slug === slug)?.name ?? slug;

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (qParam) params.set("q", qParam);
    if (sortParam) params.set("sort", sortParam);
    Object.entries(filtersFromUrl).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    params.set("limit", "24");
    return params.toString();
  }, [qParam, sortParam, filtersFromUrl]);

  const {
    data,
    isLoading,
    isPlaceholderData,
    refetch,
    error,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["search", queryString],
    queryFn: ({ pageParam }) => {
      const qs = pageParam
        ? `${queryString}&cursor=${encodeURIComponent(pageParam)}`
        : queryString;
      return apiFetchWithMeta<ProductCardItem[]>(`/search?${qs}`, {
        skipAuth: true,
      });
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.meta?.nextCursor ?? undefined,
    placeholderData: (prev) => prev,
  });

  const items = useMemo(() => data?.pages.flatMap((p) => p.data) ?? [], [data]);
  const meta = data?.pages[0]?.meta;
  const resultCount = meta?.resultCount;

  const activeFilterCount =
    Object.values(filtersFromUrl).filter(Boolean).length;
  const hasQueryContext = Boolean(qParam) || activeFilterCount > 0;

  const showInitialSkeleton = isLoading && !data;
  const noResults =
    !isLoading &&
    !error &&
    items.length === 0 &&
    (hasQueryContext || resultCount === 0);

  function pushParams(next: {
    q?: string;
    sort?: string;
    filters?: FilterState;
  }) {
    const params = new URLSearchParams();
    const nextQ = (next.q !== undefined ? next.q : qParam).trim();
    const nextSort = next.sort ?? sortParam;
    const nextFilters = next.filters ?? filtersFromUrl;

    if (nextQ) params.set("q", nextQ);
    // Drop default sorts from the URL to keep links clean
    if (nextSort === "relevance" && nextQ) {
      // keep for clarity when searching
      params.set("sort", nextSort);
    } else if (nextSort === "newest" && !nextQ) {
      // default browse — omit
    } else if (nextSort) {
      params.set("sort", nextSort);
    }

    Object.entries(nextFilters).forEach(([k, v]) => {
      if (v) params.set(k, String(v));
    });
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search", { scroll: false });
    // Someone far down the old results starts at the top of the new ones.
    const section = resultsRef.current;
    const header = parseFloat(
      document.documentElement.style.getPropertyValue("--app-header-height"),
    );
    if (section && section.getBoundingClientRect().top < (header || 0)) {
      section.scrollIntoView();
    }
  }

  function clearAll() {
    pushParams({ q: "", sort: "newest", filters: {} });
  }

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <header className="flex min-h-[2rem] flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight md:text-[40px]">
          {qParam
            ? `Results for “${qParam}”`
            : filtersFromUrl.category
              ? categoryName(filtersFromUrl.category)
              : "Explore"}
        </h1>
        <p className="text-sm text-muted md:text-[15px]" role="status">
          {typeof resultCount === "number" && !showInitialSkeleton
            ? `${resultCount} ${resultCount === 1 ? "piece" : "pieces"} available`
            : null}
        </p>
      </header>

      {/* Wider screens use the field in the header. */}
      <SearchBox query={qParam} className="sm:hidden" />

      {!hasQueryContext && sortParam === "newest" ? (
        <Discovery categories={activeCategories} />
      ) : null}

      <div className="lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <aside
          aria-label="Filters"
          className="thin-scrollbar sticky top-[calc(var(--app-header-height,8rem)+1rem)] hidden max-h-[calc(100dvh-var(--app-header-height,8rem)-2rem)] overflow-y-auto overscroll-contain rounded-[20px] border border-card-border bg-surface px-5 py-3 lg:block"
        >
          <div className="flex min-h-[48px] items-center justify-between border-b border-card-border">
            <h2 className="text-lg font-semibold tracking-tight">Filters</h2>
            {activeFilterCount > 0 ? (
              <button
                type="button"
                onClick={() => pushParams({ filters: {} })}
                className="min-h-[44px] text-xs font-bold text-primary hover:underline"
              >
                Reset
              </button>
            ) : null}
          </div>
          <FilterSections
            value={filtersFromUrl}
            onChange={(filters) => pushParams({ filters })}
            facets={facets}
            categories={activeCategories}
          />
        </aside>

        <section
          ref={resultsRef}
          aria-label="Results"
          className="flex min-w-0 scroll-mt-[var(--app-header-height,8rem)] flex-col gap-4"
        >
          {/* Stays under the header while scrolling through results. */}
          <div className="sticky top-[var(--app-header-height,8rem)] z-20 -mx-4 flex items-center gap-3 border-b border-card-border bg-bg px-4 py-3 md:mx-0 md:px-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 gap-2 bg-surface lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-haspopup="dialog"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 ? (
                <span className="rounded-full bg-primary px-1.5 text-[10px] text-surface">
                  {activeFilterCount}
                </span>
              ) : null}
            </Button>
            <h2 className="hidden text-lg font-semibold tracking-tight lg:block">
              {hasQueryContext ? "Matching pieces" : "All pieces"}
            </h2>
            {hasQueryContext && !noResults ? (
              <button
                type="button"
                onClick={clearAll}
                className="min-h-[44px] shrink-0 px-1 text-sm font-bold text-primary underline-offset-2 hover:underline"
              >
                Clear all
              </button>
            ) : null}
            {hasQueryContext && !noResults ? (
              <SaveSearchButton q={qParam} filters={filtersFromUrl} />
            ) : null}
            <div
              className={cn(
                "ml-auto w-[170px] shrink sm:w-[210px]",
                noResults && "invisible",
              )}
            >
              <Select
                aria-label="Sort results"
                value={sortParam}
                onChange={(e) => pushParams({ sort: e.target.value })}
                options={[
                  // Relevance means nothing without search words.
                  ...(qParam
                    ? [{ value: "relevance", label: "Relevance" }]
                    : []),
                  { value: "newest", label: "Newest" },
                  { value: "price_asc", label: "Price: low to high" },
                  { value: "price_desc", label: "Price: high to low" },
                ]}
              />
            </div>
          </div>

          <FilterChips
            filters={filtersFromUrl}
            categoryName={(slug) => categoryName(slug) ?? slug}
            onChange={(filters) => pushParams({ filters })}
          />

          {showInitialSkeleton ? (
            <GridSkeleton />
          ) : error && !items.length ? (
            <LoadError
              message={
                error instanceof ApiError
                  ? error.message
                  : "Search failed. Please try again."
              }
              onRetry={() => void refetch()}
            />
          ) : noResults ? (
            <NoResults
              q={qParam}
              filters={filtersFromUrl}
              categories={activeCategories}
              onChange={(next) => {
                pushParams({
                  ...next,
                  sort: next.q === "" ? "newest" : undefined,
                });
              }}
            />
          ) : (
            <>
              <div
                aria-busy={isFetching}
                className={cn(
                  "transition-opacity",
                  isPlaceholderData ? "opacity-60" : "opacity-100",
                )}
              >
                <ProductGrid
                  items={items}
                  className="gap-x-4 gap-y-8 md:gap-x-5 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4"
                />
              </div>
              <AutoLoad
                shown={items.length}
                total={Number(resultCount ?? 0)}
                pages={data?.pages.length ?? 0}
                hasMore={Boolean(hasNextPage)}
                loading={isFetchingNextPage}
                failed={Boolean(error)}
                onMore={() => void fetchNextPage()}
              />
            </>
          )}
        </section>
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        value={filtersFromUrl}
        onApply={(filters) => pushParams({ filters })}
        categories={activeCategories}
        q={qParam || undefined}
      />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <PageLoader />
      }
    >
      <SearchInner />
    </Suspense>
  );
}
