"use client";

import { Heart, Search } from "lucide-react";
import Link from "next/link";
import type { ProductCardItem } from "@repose/api-types";
import { usePagedList } from "@/lib/paged";
import { LoadMore } from "@/components/ui/load-more";
import { ProductGrid } from "@/components/product/product-grid";
import { TrendingRail } from "@/components/product/recommendation-rails";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { GridSkeleton, LoadError } from "@/components/ui/loading";

/**
 * The wishlist. `embedded` is for the profile panel, which is narrower than the
 * full page, so it uses fewer columns.
 */
export function SavedView({ embedded = false }: { embedded?: boolean }) {
  const list = usePagedList<ProductCardItem>(
    ["saved"],
    "/listings/saved?limit=24",
  );
  const { items: data, isLoading, error, refetch, hasNextPage } = list;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Saved items"
        subtitle={
          data.length
            ? `${data.length}${hasNextPage ? "+" : ""} ${data.length === 1 ? "piece" : "pieces"} on your wishlist`
            : "Pieces you've hearted, all in one place."
        }
        crumbs={
          embedded
            ? undefined
            : [{ label: "Account", href: "/profile" }, { label: "Saved" }]
        }
        action={
          data.length ? (
            <Link
              href="/search"
              className="inline-flex h-10 items-center gap-2 rounded-pill border border-card-border px-4 text-[13px] font-semibold text-primary transition-colors hover:border-primary"
            >
              <Search className="h-4 w-4" />
              Keep browsing
            </Link>
          ) : undefined
        }
      />

      {isLoading ? (
        <GridSkeleton items={embedded ? 6 : 8} />
      ) : error ? (
        <LoadError
          message="Could not load saved items."
          onRetry={refetch}
        />
      ) : !data.length ? (
        <>
          <EmptyState
            title="Nothing saved yet"
            description="Tap the heart on any listing to keep it here for later."
            icon={<Heart className="h-6 w-6" />}
            action={
              <Link href="/search">
                <Button>Browse listings</Button>
              </Link>
            }
          />
          {embedded ? null : <TrendingRail title="Inspired for you" />}
        </>
      ) : (
        <>
          <ProductGrid
            className={
              embedded
                ? "grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-3 2xl:grid-cols-3"
                : "gap-x-4 gap-y-8 md:gap-x-5"
            }
            items={data}
            enableSave
            savedIds={data.map((i) => i.id)}
          />
          <LoadMore list={list} />
        </>
      )}
    </div>
  );
}
