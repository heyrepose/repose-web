"use client";

import { Pencil, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CONDITION_BADGE } from "@repose/ui";
import { Avatar } from "@/components/chat/avatar";
import {
  CONDITION_DESCRIPTION,
  ConditionBadge,
} from "@/components/product/condition-badge";
import { PriceTag } from "@/components/product/price-tag";
import { ProductCard } from "@/components/product/product-card";
import { PreviewPhotos } from "@/components/sell/preview-photos";
import { Segmented } from "@/components/ui/segmented";
import type { DraftListing } from "@/lib/sell";

export type PreviewSeller = {
  username?: string | null;
  fullName?: string;
  avatarUrl?: string | null;
  ratingAvg?: number | string;
  ratingCount?: number;
};

const VIEWS = [
  { value: "page", label: "Listing page" },
  { value: "card", label: "In search" },
] as const;

function Edit({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-pill px-3 text-xs font-bold text-primary hover:bg-tint"
    >
      <Pencil className="h-3.5 w-3.5" aria-hidden />
      Edit
      <span className="sr-only"> {label}</span>
    </Link>
  );
}

/** The draft as buyers will meet it, with a way to change each part. */
export function ListingPreview({
  listing,
  seller,
}: {
  listing: DraftListing;
  seller?: PreviewSeller;
}) {
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("page");
  const step = (name: string) =>
    `/sell/${listing.id}/${name}?from=preview`;
  const title = listing.title || "Untitled";
  const condition = listing.condition;
  const cover = [...listing.images].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  )[0];
  const rating = Number(seller?.ratingAvg ?? 0);

  const details = [
    { label: "Brand", value: listing.brand },
    { label: "Size", value: listing.size },
    {
      label: "Condition",
      value: condition ? CONDITION_BADGE[condition].label : null,
    },
    { label: "Category", value: listing.category?.name },
  ].filter((d): d is { label: string; value: string } => Boolean(d.value));

  return (
    <div className="flex flex-col gap-3">
      <Segmented
        label="Preview as"
        value={view}
        onChange={setView}
        options={VIEWS}
        className="mx-auto w-full max-w-xs"
      />

      {view === "card" ? (
        <div className="rounded-card border border-dashed border-card-border bg-tint p-6">
          {/* Not clickable: the listing has no public page yet. */}
          <div
            className="pointer-events-none mx-auto max-w-[240px]"
            ref={(node) => node?.setAttribute("inert", "")}
          >
            <ProductCard
              item={{
                id: listing.id,
                title,
                brand: listing.brand,
                priceAed: listing.priceAed ?? "0",
                condition: condition ?? "GOOD",
                mainImageUrl: cover?.url ?? null,
              }}
            />
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            Your first photo is the one buyers see here.
          </p>
        </div>
      ) : (
        <article
          aria-label="Listing preview"
          className="overflow-hidden rounded-card border border-card-border bg-surface shadow-card md:grid md:grid-cols-2"
        >
          <div className="relative min-w-0 pb-3">
            <PreviewPhotos images={listing.images} />
            <div className="flex justify-end px-2 pt-1">
              <Edit href={step("photos")} label="photos" />
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4 border-t border-card-border p-4 md:border-l md:border-t-0">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {listing.brand ? (
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                      {listing.brand}
                    </p>
                  ) : null}
                  <h2 className="mt-1 break-words text-xl font-bold leading-snug">
                    {title}
                  </h2>
                </div>
                <Edit href={step("details")} label="details" />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <PriceTag
                    priceAed={listing.priceAed ?? "0"}
                    className="text-3xl"
                  />
                  {condition ? <ConditionBadge condition={condition} /> : null}
                </div>
                <Edit href={step("condition-price")} label="price and condition" />
              </div>
              {condition ? (
                <p className="mt-1 text-sm text-muted">
                  {CONDITION_DESCRIPTION[condition]}
                </p>
              ) : null}
            </div>

            {/* A picture of the buyer's button, not a working one. */}
            <p
              className="flex min-h-[48px] items-center justify-center rounded-pill bg-primary text-sm font-semibold text-surface opacity-60"
              aria-hidden
            >
              Buy now
            </p>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-card-border bg-card-border">
              {details.map((d) => (
                <div
                  key={d.label}
                  className="bg-surface px-3 py-2.5 last:odd:col-span-2"
                >
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {d.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-sm font-semibold">
                    {d.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="text-sm font-bold">Description</h3>
              <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-muted">
                {listing.description?.trim() || "No description added."}
              </p>
            </div>

            {seller ? (
              <div className="flex items-center gap-3 border-t border-card-border pt-3">
                <Avatar
                  name={seller.username ?? seller.fullName ?? "?"}
                  url={seller.avatarUrl}
                />
                <div className="min-w-0 text-sm">
                  <p className="truncate font-bold">
                    {seller.username ?? seller.fullName}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-muted">
                    {seller.ratingCount ? (
                      <>
                        <Star className="h-3 w-3 fill-primary text-primary" />
                        {rating.toFixed(1)} ({seller.ratingCount})
                      </>
                    ) : (
                      "No reviews yet"
                    )}
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </article>
      )}
    </div>
  );
}
