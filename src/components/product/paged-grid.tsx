"use client";

import type { ProductCardItem } from "@repose/api-types";
import { useState } from "react";
import { apiFetchWithMeta } from "@/lib/api-client";
import { LoadMore } from "@/components/ui/load-more";
import { useToast } from "@/components/ui/toast";
import { ProductGrid } from "./product-grid";

type Props = {
  /** The page rendered on the server. */
  initialItems: ProductCardItem[];
  initialCursor: string | null;
  /** List endpoint including its query string; the cursor is appended. */
  path: string;
  emptyTitle?: string;
  emptyMessage?: string;
};

/**
 * Server-rendered product grid that fetches further pages in the browser.
 * Give it `key={path}` so a filter change starts over.
 */
export function PagedGrid({
  initialItems,
  initialCursor,
  path,
  emptyTitle,
  emptyMessage,
}: Props) {
  const { toast } = useToast();
  const [extra, setExtra] = useState<ProductCardItem[]>([]);
  const [cursor, setCursor] = useState(initialCursor);
  const [busy, setBusy] = useState(false);

  async function loadMore() {
    if (!cursor) return;
    setBusy(true);
    try {
      const page = await apiFetchWithMeta<ProductCardItem[]>(
        `${path}&cursor=${encodeURIComponent(cursor)}`,
        { skipAuth: true },
      );
      setExtra((items) => [...items, ...page.data]);
      setCursor(page.meta?.nextCursor ?? null);
    } catch (e) {
      toast("Could not load more", "error", e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ProductGrid
        items={[...initialItems, ...extra]}
        emptyTitle={emptyTitle}
        emptyMessage={emptyMessage}
      />
      <LoadMore
        list={{
          hasNextPage: Boolean(cursor),
          isFetchingNextPage: busy,
          fetchNextPage: loadMore,
        }}
      />
    </div>
  );
}
