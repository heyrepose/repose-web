"use client";

import { Heart } from "lucide-react";
import type { ProductCardItem } from "@repose/api-types";
import { usePagedList } from "@/lib/paged";
import { LoadMore } from "@/components/ui/load-more";
import { ProductGrid } from "@/components/product/product-grid";
import { TrendingRail } from "@/components/product/recommendation-rails";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";

export default function SavedPage() {
  const list = usePagedList<ProductCardItem>(
    ["saved"],
    "/listings/saved?limit=24",
  );
  const { items: data, isLoading, error, hasNextPage } = list;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Saved items"
        subtitle={
          data.length
            ? `${data.length}${hasNextPage ? "+" : ""} ${data.length === 1 ? "piece" : "pieces"} on your wishlist`
            : "Items you've hearted."
        }
        crumbs={[{ label: "Account", href: "/profile" }, { label: "Saved" }]}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : error ? (
        <p className="text-sm text-muted">Could not load saved items.</p>
      ) : !data.length ? (
        <>
          <EmptyState
            title="Nothing saved yet"
            description="Tap the heart on any listing to save it here."
            icon={<Heart className="h-6 w-6" />}
            action={
              <Link href="/search">
                <Button>Browse listings</Button>
              </Link>
            }
          />
          <TrendingRail title="Inspired for you" />
        </>
      ) : (
        <>
          <ProductGrid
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
