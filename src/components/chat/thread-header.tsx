"use client";

import { ArrowLeft } from "lucide-react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { Avatar } from "@/components/chat/avatar";
import { Button } from "@/components/ui/button";
import type { Conversation } from "@/lib/chat";
import { formatAed } from "@/lib/utils";

/** Who you are talking to, and the item you are talking about. */
export function ThreadHeader({
  conversation,
  typing,
  isSeller,
}: {
  conversation?: Conversation;
  typing: boolean;
  isSeller: boolean;
}) {
  const person = conversation?.otherUser;
  const listing = conversation?.listing;
  const status = listing?.status;
  // Removed listings and other people's drafts have no page to open.
  const viewable = status === "ACTIVE" || status === "SOLD";
  const note =
    status === "SOLD"
      ? "Sold"
      : status && status !== "ACTIVE"
        ? "No longer available"
        : null;

  return (
    <header className="shrink-0 border-b border-card-border bg-surface pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-[60px] items-center gap-2 px-2 md:px-4">
        <Link
          href="/messages"
          aria-label="Back to messages"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-tint md:hidden"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        {person ? (
          <Link
            href={`/seller/${person.username}`}
            className="flex min-w-0 flex-1 items-center gap-3 py-1"
          >
            <Avatar name={person.username} url={person.avatarUrl} />
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold">
                {person.username}
              </span>
              <span className="block text-xs text-muted">
                {typing ? (
                  <span className="font-semibold text-primary">typing…</span>
                ) : isSeller ? (
                  "Buyer · View profile"
                ) : (
                  "Seller · View profile"
                )}
              </span>
            </span>
          </Link>
        ) : (
          <span className="flex-1 text-sm font-bold">Chat</span>
        )}
      </div>

      {listing ? (
        <div className="flex items-center gap-3 border-t border-card-border bg-tint px-3 py-2 md:px-4">
          <span className="relative h-14 w-[45px] shrink-0 overflow-hidden rounded-[8px] bg-accent-soft">
            {listing.mainImageUrl ? (
              <Image
                src={listing.mainImageUrl}
                alt=""
                fill
                sizes="45px"
                className="object-cover"
              />
            ) : null}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">
              {listing.title ?? "Listing"}
            </span>
            <span className="flex flex-wrap items-center gap-x-2 text-sm">
              {listing.priceAed ? (
                <span className="font-bold text-primary">
                  {formatAed(listing.priceAed)}
                </span>
              ) : null}
              {note ? (
                <span className="rounded-pill bg-surface px-2 py-0.5 text-[11px] font-bold text-text">
                  {note}
                </span>
              ) : null}
            </span>
          </span>
          {viewable ? (
            <span className="flex shrink-0 gap-2">
              <Link href={`/listing/${listing.id}`}>
                <Button size="sm" variant="outline">
                  View
                </Button>
              </Link>
              {status === "ACTIVE" && !isSeller ? (
                <Link href={`/checkout?listingId=${listing.id}`}>
                  <Button size="sm">Buy now</Button>
                </Link>
              ) : null}
            </span>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
