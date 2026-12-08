import Link from "next/link";
import type { ProductCardItem } from "@repose/api-types";
import { ProductGrid } from "@/components/product/product-grid";

export function NewArrivals({
  items,
  totalCount,
}: {
  items: ProductCardItem[];
  totalCount?: number | null;
}) {
  const viewAllLabel =
    totalCount != null && totalCount > 0
      ? `View all ${totalCount.toLocaleString("en-US")}`
      : "View all";

  return (
    <section>
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
        <h2 className="text-xl font-bold text-primary md:text-2xl">
          New arrivals
        </h2>
        {items.length > 0 ? (
          <Link
            href="/search?filter=new-arrivals&sort=newest"
            className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>

      <ProductGrid items={items} className="md:grid-cols-4 2xl:grid-cols-4" />
    </section>
  );
}
