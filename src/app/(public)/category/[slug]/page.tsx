import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { ProductCardItem } from "@repose/api-types";
import { PagedGrid } from "@/components/product/paged-grid";
import { CategoryFilters } from "@/components/filters/category-filters";
import { CategoryNoResults } from "@/components/filters/category-no-results";
import { serverFetch, serverFetchWithMeta } from "@/lib/api-client";
import { CategoryBanner } from "@/components/category/category-banner";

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
  const count = search.meta?.resultCount ?? listings.length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <CategoryBanner
        slug={params.slug}
        eyebrow="Pre-loved"
        title={category?.name ?? params.slug}
        description={
          catError ? "Category details unavailable." : category?.description
        }
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Explore", href: "/search" },
          { label: category?.name ?? params.slug },
        ]}
        meta={
          !search.error
            ? `${count.toLocaleString("en-US")} ${count === 1 ? "piece" : "pieces"} available`
            : undefined
        }
      />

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
