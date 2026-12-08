import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { ProductCardItem } from "@repose/api-types";
import { PagedGrid } from "@/components/product/paged-grid";
import { CategoryFilters } from "@/components/filters/category-filters";
import { CategoryNoResults } from "@/components/filters/category-no-results";
import { serverFetch, serverFetchWithMeta } from "@/lib/api-client";
import { categoryIcon } from "@/lib/category-icons";
import { Breadcrumbs } from "@/components/ui/page-header";

export const revalidate = 120;

type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
};

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await paramsPromise;
  const { data } = await serverFetch<Category>(`/categories/${params.slug}`, {
    next: { revalidate: 120 },
  });
  const name = data?.name ?? params.slug;
  return {
    title: name,
    description:
      data?.description ??
      `Shop pre-loved ${name.toLowerCase()} from closets across the UAE.`,
    alternates: { canonical: `/category/${params.slug}` },
  };
}

export default async function CategoryPage({
  params: paramsPromise,
  searchParams: searchParamsPromise,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{
    sort?: string;
    brand?: string;
    size?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
  }>;
}) {
  const params = await paramsPromise;
  const searchParams = await searchParamsPromise;
  const sort = searchParams?.sort ?? "newest";
  const qs = new URLSearchParams({
    category: params.slug,
    sort,
    limit: "24",
  });
  if (searchParams?.brand) qs.set("brand", searchParams.brand);
  if (searchParams?.size) qs.set("size", searchParams.size);
  if (searchParams?.minPrice) qs.set("minPrice", searchParams.minPrice);
  if (searchParams?.maxPrice) qs.set("maxPrice", searchParams.maxPrice);
  if (searchParams?.condition) qs.set("condition", searchParams.condition);

  const [{ data: category, error: catError }, search] = await Promise.all([
    serverFetch<Category>(`/categories/${params.slug}`, {
      next: { revalidate: 120 },
    }),
    serverFetchWithMeta<ProductCardItem[]>(`/search?${qs.toString()}`, {
      next: { revalidate: 120 },
    }),
  ]);

  if (catError === "HTTP 404") notFound();

  const listings = search.data ?? [];
  const filtered = ["brand", "size", "minPrice", "maxPrice", "condition"].some(
    (key) => qs.has(key),
  );
  const Icon = categoryIcon(params.slug);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Explore", href: "/search" },
            { label: category?.name ?? params.slug },
          ]}
        />
        <header className="flex items-center justify-between gap-4 overflow-hidden rounded-card bg-primary px-5 py-8 text-surface md:px-10 md:py-12">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-accent-soft">
              Pre-loved
            </p>
            <h1 className="mt-2 text-3xl font-bold capitalize tracking-tight md:text-5xl">
              {category?.name ?? params.slug}
            </h1>
            {category?.description ? (
              <p className="mt-2 max-w-lg text-sm text-accent-soft">
                {category.description}
              </p>
            ) : null}
            {!search.error ? (
              <p className="mt-3 text-sm text-accent-soft">
                {search.meta?.resultCount ?? listings.length}{" "}
                {(search.meta?.resultCount ?? listings.length) === 1
                  ? "piece"
                  : "pieces"}{" "}
                available
              </p>
            ) : null}
            {catError ? (
              <p className="mt-2 text-sm text-accent-soft">
                Category details unavailable.
              </p>
            ) : null}
          </div>
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[rgba(255,255,255,0.1)] text-accent-soft md:h-28 md:w-28">
            <Icon
              className="h-10 w-10 md:h-14 md:w-14"
              strokeWidth={1.25}
              aria-hidden
            />
          </span>
        </header>
      </div>

      <Suspense fallback={null}>
        <CategoryFilters slug={params.slug} />
      </Suspense>

      {filtered && !search.error && !listings.length ? (
        <Suspense fallback={null}>
          <CategoryNoResults slug={params.slug} />
        </Suspense>
      ) : (
      <PagedGrid
        key={qs.toString()}
        path={`/search?${qs.toString()}`}
        initialItems={listings}
        initialCursor={search.meta?.nextCursor ?? null}
        emptyTitle="No listings yet"
        emptyMessage={
          search.error
            ? "Could not load listings for this category."
            : "Be the first to sell in this category."
        }
      />
      )}
    </div>
  );
}
