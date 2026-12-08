import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ProductCardItem } from "@repose/api-types";
import { PagedGrid } from "@/components/product/paged-grid";
import { SellerReviews } from "@/components/reviews/seller-reviews";
import { serverFetch, serverFetchWithMeta } from "@/lib/api-client";

type SellerProfile = {
  id: string;
  username: string;
  fullName?: string;
  avatarUrl?: string | null;
  bio?: string | null;
  ratingAvg?: number | string;
  ratingCount?: number;
  reviewCount?: number;
  itemsSoldCount?: number;
};

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const params = await paramsPromise;
  return {
    title: `@${params.username}`,
    description: `Pre-loved fashion from @${params.username} on Repose.`,
    alternates: { canonical: `/seller/${params.username}` },
  };
}

export default async function SellerPage({
  params: paramsPromise,
}: {
  params: Promise<{ username: string }>;
}) {
  const params = await paramsPromise;
  const { data: seller, error } = await serverFetch<SellerProfile>(
    `/users/by-username/${encodeURIComponent(params.username)}`,
    { cache: "no-store" },
  );

  const listings = seller
    ? await serverFetchWithMeta<ProductCardItem[]>(
        `/users/${seller.id}/listings?status=ACTIVE&limit=24`,
        { cache: "no-store" },
      )
    : { data: null, meta: null, error: null };

  if (error === "HTTP 404") notFound();

  if (error || !seller) {
    return (
      <p className="rounded-card border border-card-border bg-surface p-6 text-center text-sm text-muted">
        Seller not found or API unavailable.
      </p>
    );
  }

  const ratingAvg =
    typeof seller.ratingAvg === "string"
      ? Number(seller.ratingAvg)
      : seller.ratingAvg;
  const reviewCount = seller.reviewCount ?? seller.ratingCount ?? 0;

  return (
    <div className="flex flex-col gap-8">
      <header className="overflow-hidden rounded-card border border-card-border bg-surface shadow-card">
        <div className="h-24 bg-primary md:h-32" aria-hidden />
        <div className="flex flex-col items-center gap-4 px-5 pb-6 text-center md:flex-row md:items-end md:px-8 md:text-left">
          <div className="relative -mt-12 h-28 w-28 shrink-0 overflow-hidden rounded-full bg-accent-soft ring-4 ring-surface">
            {seller.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={seller.avatarUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-3xl font-bold text-primary">
                {seller.username.slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1 md:pt-4">
            <h1 className="text-2xl font-bold tracking-tight">
              @{seller.username}
            </h1>
            {seller.fullName ? (
              <p className="text-sm text-muted">{seller.fullName}</p>
            ) : null}
            {seller.bio ? (
              <p className="mt-2 max-w-xl text-sm text-text">{seller.bio}</p>
            ) : null}
          </div>
          <dl className="grid w-full grid-cols-3 divide-x divide-card-border rounded-card border border-card-border md:w-auto md:min-w-[300px]">
            {[
              { label: "Sold", value: seller.itemsSoldCount ?? 0 },
              {
                label: reviewCount ? `Rating (${reviewCount})` : "Rating",
                value:
                  reviewCount && ratingAvg != null && !Number.isNaN(ratingAvg)
                    ? ratingAvg.toFixed(1)
                    : "—",
              },
              {
                label: "For sale",
                value: `${(listings.data ?? []).length}${listings.meta?.nextCursor ? "+" : ""}`,
              },
            ].map((stat) => (
              <div key={stat.label} className="px-3 py-3 text-center">
                <dd className="text-xl font-bold text-primary">{stat.value}</dd>
                <dt className="text-xs text-muted">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section>
        <h2 className="mb-4 text-xl font-bold tracking-tight">Closet</h2>
        <PagedGrid
          key={seller.id}
          path={`/users/${seller.id}/listings?status=ACTIVE&limit=24`}
          initialItems={listings.data ?? []}
          initialCursor={listings.meta?.nextCursor ?? null}
          emptyTitle="Empty closet"
          emptyMessage={
            listings.error
              ? "Could not load listings."
              : "This seller has no active listings right now."
          }
        />
      </section>

      <section className="w-full max-w-2xl">
        <h2 className="mb-4 text-xl font-bold tracking-tight">Reviews</h2>
        <SellerReviews userId={seller.id} />
      </section>
    </div>
  );
}
