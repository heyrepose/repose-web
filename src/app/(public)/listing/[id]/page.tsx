import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { ListingCondition } from "@repose/api-types";
import {
  CONDITION_DESCRIPTION,
  ConditionBadge,
} from "@/components/product/condition-badge";
import { CONDITION_BADGE } from "@repose/ui";
import { jsonLdScript } from "@/lib/json-ld";
import { Breadcrumbs } from "@/components/ui/page-header";
import { PriceTag } from "@/components/product/price-tag";
import { ImageGallery } from "@/components/product/image-gallery";
import { RareFindBadge, SoldOverlay } from "@/components/product/badges";
import { TrackListingView } from "@/components/product/track-listing-view";
import {
  SimilarListingsRail,
  SellerListingsRail,
} from "@/components/product/recommendation-rails";
import { RecentlyViewedRail } from "@/components/product/recently-viewed-rail";
import { ListingCtaBlock } from "@/components/product/listing-cta-block";
import { SaveButton } from "@/components/product/listing-actions";
import { ShareButton } from "@/components/product/share-button";
import { SizeGuide } from "@/components/product/size-guide";
import { SellerCard } from "@/components/product/seller-card";
import { TrustSection } from "@/components/product/trust-section";
import { DescriptionAccordion } from "@/components/product/description-accordion";
import { serverFetch } from "@/lib/api-client";
import { SHARE_IMAGE } from "@/lib/site";

type ListingDetail = {
  id: string;
  title: string;
  description?: string | null;
  brand?: string | null;
  size?: string | null;
  condition: ListingCondition;
  priceAed: string;
  status: string;
  isFeatured?: boolean;
  images: Array<{ url: string; sortOrder: number }>;
  category?: { id: string; name: string; slug: string };
  seller: {
    id: string;
    username: string;
    avatarUrl?: string | null;
    ratingAvg?: number;
    ratingCount?: number;
    reviewCount?: number;
  };
  isSavedByCurrentUser?: boolean;
};

export async function generateMetadata({
  params: paramsPromise,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const params = await paramsPromise;
  const { data } = await serverFetch<ListingDetail>(`/listings/${params.id}`, {
    cache: "no-store",
  });
  if (!data) return { title: "Listing" };
  const description = [
    `AED ${data.priceAed}`,
    data.brand,
    data.size ? `Size ${data.size}` : null,
    data.description?.trim(),
  ]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 200);
  const image = data.images?.[0]?.url ?? SHARE_IMAGE;
  return {
    title: data.title,
    description,
    alternates: { canonical: `/listing/${data.id}` },
    openGraph: {
      siteName: "Repose",
      type: "website",
      url: `/listing/${data.id}`,
      title: data.title,
      description,
      images: [image],
    },
  };
}

export default async function ListingPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string }>;
}) {
  const params = await paramsPromise;
  const { data: listing, error } = await serverFetch<ListingDetail>(
    `/listings/${params.id}`,
    { cache: "no-store" },
  );

  // 400 covers an id that is not a UUID.
  if (error === "HTTP 404" || error === "HTTP 400") notFound();

  if (error || !listing) {
    return (
      <div className="rounded-card border border-card-border bg-surface p-6 text-center">
        <p className="text-sm text-muted">
          We could not load this listing. Please try again in a moment.
        </p>
        <Link href="/" className="mt-4 inline-block text-sm text-primary">
          Back home
        </Link>
      </div>
    );
  }

  const sold = listing.status === "SOLD";
  const details = [
    { label: "Brand", value: listing.brand },
    { label: "Size", value: listing.size },
    { label: "Condition", value: CONDITION_BADGE[listing.condition]?.label },
    { label: "Category", value: listing.category?.name },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description ?? undefined,
    image: listing.images?.map((i) => i.url),
    brand: listing.brand
      ? { "@type": "Brand", name: listing.brand }
      : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: "AED",
      price: listing.priceAed,
      availability:
        listing.status === "ACTIVE"
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
    },
  };

  return (
    <>
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-surface"
        aria-hidden="true"
      />

      <TrackListingView
        id={listing.id}
        title={listing.title}
        priceAed={listing.priceAed}
        condition={listing.condition}
        mainImageUrl={listing.images?.[0]?.url ?? null}
        isFeatured={listing.isFeatured}
        status={listing.status}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />

      <div className="mx-auto max-w-[1280px] pb-10 lg:pb-16">
        <Breadcrumbs
          className="mb-2"
          items={[
            { label: "Home", href: "/" },
            listing.category
              ? {
                  label: listing.category.name,
                  href: `/category/${listing.category.slug}`,
                }
              : { label: "Explore", href: "/search" },
            { label: listing.title },
          ]}
        />
        <div className="grid items-start gap-8 lg:grid-cols-[11fr_9fr] xl:gap-16">
          <div className="relative min-w-0">
            <ImageGallery images={listing.images ?? []} alt={listing.title} />
            {listing.isFeatured ? (
              <div className="pointer-events-none absolute right-4 top-4 z-20">
                <RareFindBadge />
              </div>
            ) : null}
            {sold ? (
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-card">
                <SoldOverlay />
              </div>
            ) : null}
          </div>

          
          <div className="flex min-w-0 flex-col">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                {listing.brand ? (
                  <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#8d8272]">
                    {listing.brand}
                  </h2>
                ) : null}
                <h1 className="text-[26px] font-semibold leading-[1.15] tracking-tight text-text lg:text-[38px]">
                  {listing.title}
                </h1>
              </div>
              <div className="-mr-2 -mt-1 flex shrink-0 items-center">
                <ShareButton
                  path={`/listing/${listing.id}`}
                  title={listing.title}
                />
                <SaveButton
                  listingId={listing.id}
                  initiallySaved={Boolean(listing.isSavedByCurrentUser)}
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-y border-card-border py-5">
              <PriceTag priceAed={listing.priceAed} className="text-[34px] text-primary lg:text-[40px]" />
              <ConditionBadge
                condition={listing.condition}
                className="px-3 py-1.5 text-[11px]"
              />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {CONDITION_DESCRIPTION[listing.condition]}
            </p>

            <div className="mt-6 hidden w-full lg:block">
              <ListingCtaBlock
                listingId={listing.id}
                sellerId={listing.seller.id}
                status={listing.status}
                priceAed={listing.priceAed}
              />
            </div>

            <TrustSection />

            {/* Plain rows, no card: label on the left, value on the right */}
            <dl className="mt-6 border-t border-card-border">
              {details.map((d) => (
                <div
                  key={d.label}
                  className="flex items-baseline justify-between gap-6 border-b border-card-border py-3.5"
                >
                  <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                    {d.label}
                  </dt>
                  <dd className="text-right text-[15px] font-medium">
                    {d.value}
                  </dd>
                </div>
              ))}
            </dl>

            <SizeGuide
              categorySlug={listing.category?.slug}
              size={listing.size}
            />

            <DescriptionAccordion
              description={listing.description}
              condition={listing.condition}
            />
            <SellerCard seller={listing.seller} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] pb-24 lg:pb-8">
        <SimilarListingsRail listingId={listing.id} />
        <SellerListingsRail
          sellerId={listing.seller.id}
          excludeId={listing.id}
        />
        <RecentlyViewedRail excludeId={listing.id} />
      </div>

      {/* Sit above mobile bottom nav */}
      <div className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 border-t border-card-border bg-surface px-screen py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.03)] backdrop-blur lg:hidden">
        <div className="mx-auto w-full max-w-lg">
          <ListingCtaBlock
            listingId={listing.id}
            sellerId={listing.seller.id}
            status={listing.status}
            priceAed={listing.priceAed}
            compact
          />
        </div>
      </div>
    </>
  );
}
