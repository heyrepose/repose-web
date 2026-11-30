"use client";

import { useAuth } from "@/lib/hooks";
import { AddToCartButton } from "@/components/product/add-to-cart-button";
import { MessageSellerButton } from "@/components/product/listing-actions";
import { BuyButton } from "@/components/product/buy-button";
import { OwnerListingActions } from "@/components/product/owner-listing-actions";
import { ReportListingButton } from "@/components/product/report-listing-button";

type Props = {
  listingId: string;
  sellerId: string;
  status: string;
  priceAed: string;
  initiallySaved?: boolean;
  /** Hide report + unavailable copy (mobile sticky bar). */
  compact?: boolean;
};

/** Buyer CTA block or owner management — client so we can compare auth user. */
export function ListingCtaBlock({
  listingId,
  sellerId,
  status,
  priceAed,
  compact = false,
}: Props) {
  const { user } = useAuth();
  const isOwner = Boolean(user?.id && user.id === sellerId);

  if (isOwner) {
    return <OwnerListingActions listingId={listingId} status={status} />;
  }

  if (compact) {
    return status === "ACTIVE" ? (
      <div className="flex gap-2">
        <MessageSellerButton
          listingId={listingId}
          sellerId={sellerId}
          iconOnly
        />
        <AddToCartButton listingId={listingId} className="flex-1 px-3" />
        <BuyButton
          listingId={listingId}
          priceAed={priceAed}
          className="flex-1 px-3 text-sm"
        />
      </div>
    ) : (
      <p className="w-full text-center text-sm text-muted">
        This item is no longer available
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {status === "ACTIVE" ? (
        <>
          <BuyButton listingId={listingId} priceAed={priceAed} />
          <AddToCartButton listingId={listingId} />
          <MessageSellerButton listingId={listingId} sellerId={sellerId} />
        </>
      ) : (
        <p className="rounded-card border border-card-border bg-surface p-4 text-center text-sm text-muted">
          This item is no longer available.
        </p>
      )}
      <div className="flex justify-center">
        <ReportListingButton listingId={listingId} />
      </div>
    </div>
  );
}
