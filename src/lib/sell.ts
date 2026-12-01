"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { ListingCondition } from "@repose/api-types";
import { apiFetch } from "./api-client";

export type DraftListing = {
  id: string;
  status: string;
  title?: string | null;
  brand?: string | null;
  size?: string | null;
  description?: string | null;
  condition?: ListingCondition | null;
  priceAed?: string | null;
  images: Array<{ url: string; sortOrder: number }>;
  category?: { name: string; slug: string } | null;
};

export function useDraftListing(listingId: string) {
  return useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => apiFetch<DraftListing>(`/listings/${listingId}`),
  });
}

/** Steps after the category is chosen, in order. */
export const SELL_STEPS = [
  { label: "Category", path: null },
  { label: "Details", path: "details" },
  { label: "Price", path: "condition-price" },
  { label: "Photos", path: "photos" },
  { label: "Preview", path: "checkout" },
] as const;

/**
 * True when the seller came from the preview to change something, so saving
 * should take them straight back.
 */
export function useFromPreview(): boolean {
  const [fromPreview, setFromPreview] = useState(false);
  useEffect(() => {
    setFromPreview(
      new URLSearchParams(window.location.search).get("from") === "preview",
    );
  }, []);
  return fromPreview;
}

export const COMMISSION_RATE = 0.1;

/** What the buyer pays, our share and the seller's, worked out in fils. */
export function earnings(priceAed: string | number | null | undefined) {
  const price = Math.round(Number(priceAed) * 100);
  if (!Number.isFinite(price) || price <= 0) return null;
  const commission = Math.round(price * COMMISSION_RATE);
  return {
    price: price / 100,
    commission: commission / 100,
    seller: (price - commission) / 100,
  };
}

/** Common sizes per category; sellers can always type another. */
export function sizeSuggestions(categorySlug?: string): string[] {
  if (categorySlug === "women" || categorySlug === "men") {
    return ["XS", "S", "M", "L", "XL", "XXL"];
  }
  if (categorySlug === "shoes") {
    return ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];
  }
  if (categorySlug === "bags" || categorySlug === "accessories") {
    return ["One size"];
  }
  return [];
}
