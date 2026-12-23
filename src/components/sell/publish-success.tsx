"use client";

import { Check, Share2 } from "lucide-react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/components/ui/confetti";
import { useToast } from "@/components/ui/toast";
import type { DraftListing } from "@/lib/sell";
import { shareLink } from "@/lib/share";
import { formatAed } from "@/lib/utils";

export function PublishSuccess({
  listing,
  needsPayoutSetup,
}: {
  listing: DraftListing;
  needsPayoutSetup: boolean;
}) {
  const { toast } = useToast();
  const cover = [...listing.images].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )[0];

  async function share() {
    const result = await shareLink(
      `${window.location.origin}/listing/${listing.id}`,
      listing.title ?? "My Repose listing",
    );
    if (result === "copied") toast("Link copied", "success");
    if (result === "failed") toast("Could not copy link", "error");
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 py-6 text-center animate-scale-in">
      <Confetti onceKey={`published-${listing.id}`} />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-primary">
        <Check className="h-8 w-8" strokeWidth={2.5} />
      </div>
      <div>
        <h1 className="text-2xl font-bold">Listing is live</h1>
        <p className="mt-1 text-sm text-muted">
          Buyers can now find it. Share it to sell faster.
        </p>
      </div>

      <div className="flex w-full items-center gap-3 rounded-[18px] bg-bg p-3 text-left">
        <span className="relative h-24 w-[77px] shrink-0 overflow-hidden rounded-[8px] bg-accent-soft">
          {cover ? (
            <Image
              src={cover.url}
              alt=""
              fill
              sizes="77px"
              className="object-cover"
            />
          ) : null}
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 text-sm font-semibold">
            {listing.title}
          </span>
          <span className="mt-1 block text-lg font-bold text-primary">
            {formatAed(listing.priceAed ?? "0")}
          </span>
        </span>
      </div>

      {needsPayoutSetup ? (
        <div className="w-full rounded-[18px] bg-tint p-5 text-left text-sm">
          <p className="font-bold text-primary">Set up payouts next</p>
          <p className="mt-1">
            You need this before you can ship a sold item and get paid.
          </p>
          <Link href="/profile/wallet" className="mt-3 inline-block">
            <Button size="sm">Set up payouts</Button>
          </Link>
        </div>
      ) : null}

      <div className="flex w-full flex-col gap-3">
        <Link href={`/listing/${listing.id}`} className="w-full">
          <Button className="w-full">View listing</Button>
        </Link>
        <Button variant="outline" className="w-full" onClick={share}>
          <Share2 className="h-4 w-4" aria-hidden />
          Share link
        </Button>
        <div className="flex justify-center gap-2">
          <Link href={`/sell/${listing.id}/edit`}>
            <Button variant="ghost" size="sm">
              Edit listing
            </Button>
          </Link>
          <Link href="/sell">
            <Button variant="ghost" size="sm">
              List another item
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
