import Image from "@/components/ui/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ProductCardItem } from "@repose/api-types";
import { PagedGrid } from "@/components/product/paged-grid";
import { SellerReviews } from "@/components/reviews/seller-reviews";
import { ProfileTabs } from "@/components/profile/profile-tabs";
import { LevelBadge } from "@/components/profile/level-badge";
import { SellerActions } from "@/components/profile/seller-actions";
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
  followerCount?: number;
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

  const hasRating =
    reviewCount > 0 && ratingAvg != null && !Number.isNaN(ratingAvg);
  const activeCount = `${(listings.data ?? []).length}${listings.meta?.nextCursor ? "+" : ""}`;
  const displayName = seller.fullName || `@${seller.username}`;
  const initials = displayName.replace(/^@/, "").slice(0, 2).toUpperCase();

  return (
    /* Full-bleed past the shell's gutters, like the home hero */
    <div className="relative left-1/2 -ml-[50vw] -mt-4 w-screen">
      <div className="relative h-40 overflow-hidden bg-[#dcd3bf] sm:h-52 md:h-60 lg:h-72">
        <Image
          src="/images/banner-profile.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_62%]"
        />
      </div>

      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 lg:px-10">
        {/* Avatar straddles the banner's bottom edge, on the left */}
        <div className="relative z-10 -mt-20 flex h-40 w-40 items-center justify-center overflow-hidden rounded-full bg-bg shadow-[0_10px_30px_rgba(0,0,0,0.18)] ring-[5px] ring-primary md:-mt-32 md:h-56 md:w-56">
          {seller.avatarUrl ? (
            <Image
                src={seller.avatarUrl}
                alt=""
                fill
                sizes="224px"
                className="object-cover"
              />
          ) : (
            <span className="text-3xl font-bold text-primary">{initials}</span>
          )}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_380px] md:items-start md:gap-10">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold tracking-tight md:text-[40px] md:leading-[1.1]">
              {displayName}
            </h1>
            <p className="mt-1 text-base text-muted">@{seller.username}</p>
            <LevelBadge
              className="mt-2"
              itemsSold={seller.itemsSoldCount ?? 0}
              ratingAvg={ratingAvg}
              ratingCount={seller.ratingCount ?? reviewCount}
            />

            <p className="mt-2 text-sm">
              {hasRating ? (
                <>
                  <span className="font-bold">{ratingAvg!.toFixed(1)}</span>{" "}
                  <span className="text-muted">
                    ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className="text-muted">No reviews yet</span>
              )}
            </p>

            {seller.bio ? (
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted">
                {seller.bio}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4">
            <dl className="grid grid-cols-3 divide-x divide-card-border rounded-[20px] border border-card-border bg-surface">
              {[
                { label: "Sales", value: seller.itemsSoldCount ?? 0 },
                { label: "Active", value: activeCount },
                { label: "Followers", value: seller.followerCount ?? 0 },
              ].map((stat) => (
                <div key={stat.label} className="py-4 text-center">
                  <dd className="text-2xl font-bold text-primary">
                    {stat.value}
                  </dd>
                  <dt className="mt-0.5 text-sm text-muted">{stat.label}</dt>
                </div>
              ))}
            </dl>

            <SellerActions
              sellerId={seller.id}
              username={seller.username}
              displayName={displayName}
              contactListingId={listings.data?.[0]?.id ?? null}
            />
          </div>
        </div>

        <div className="mt-8 pb-10">
          <ProfileTabs
            tabs={[
              {
                id: "listings",
                label: "Listings",
                count: listings.meta?.nextCursor
                  ? undefined
                  : (listings.data ?? []).length,
                content: (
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
                ),
              },
              {
                id: "reviews",
                label: "Reviews",
                count: reviewCount,
                content: (
                  <div className="max-w-2xl">
                    <SellerReviews userId={seller.id} />
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
