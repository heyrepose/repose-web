"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { ProductCardItem } from "@repose/api-types";
import { ProductGrid } from "@/components/product/product-grid";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/lib/hooks";

/** "New from sellers you follow". Renders nothing for guests or when there is nothing new. */
export function FollowingFeed() {
  const { isAuthenticated, hydrated } = useAuth();
  const { data } = useQuery({
    queryKey: ["following-feed"],
    queryFn: () => apiFetch<ProductCardItem[]>("/feed/following?limit=5"),
    enabled: hydrated && isAuthenticated,
  });

  if (!data?.length) return null;

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
        <h2 className="text-xl font-medium tracking-tight text-primary md:text-[28px] md:leading-tight">
          New from sellers you follow
        </h2>
        <Link
          href="/settings/people"
          className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-medium text-primary underline underline-offset-4 hover:opacity-80 md:text-sm"
        >
          Manage
        </Link>
      </div>
      <ProductGrid
        items={data}
        className="sm:grid-cols-3 md:grid-cols-5 md:gap-5 lg:grid-cols-5 2xl:grid-cols-5"
      />
    </section>
  );
}
