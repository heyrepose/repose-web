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
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#9b8b75]">
            Added in the last 24 hours
          </p>
          <h2 className="mt-1 text-xl font-medium tracking-tight text-primary md:text-[28px] md:leading-tight">
            New Arrivals
          </h2>
        </div>
        {items.length > 0 ? (
          <Link
            href="/search?filter=new-arrivals&sort=newest"
            className="inline-flex min-h-[44px] shrink-0 items-center text-xs font-medium text-primary underline md:text-sm underline-offset-4 hover:opacity-80"
          >
            {viewAllLabel}
          </Link>
        ) : null}
      </div>

      <ProductGrid
        items={items}
        className="sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5 2xl:grid-cols-5"
      />
    </section>
  );
}
