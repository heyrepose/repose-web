/**
 * Seller levels are a friendly label for how far along someone is. They are worked out from
 * sales and reviews already on the account; they change nothing about fees or payouts.
 */
export type SellerLevelKey = "new" | "rising" | "trusted" | "top";

export type SellerLevel = {
  key: SellerLevelKey;
  label: string;
  /** Sales needed to reach this level. */
  minSales: number;
};

export const SELLER_LEVELS: SellerLevel[] = [
  { key: "new", label: "New seller", minSales: 0 },
  { key: "rising", label: "Rising seller", minSales: 1 },
  { key: "trusted", label: "Trusted seller", minSales: 5 },
  { key: "top", label: "Top seller", minSales: 20 },
];

/** Top seller also needs good reviews, so a high count alone is not enough. */
const TOP_MIN_RATING = 4.5;
const TOP_MIN_REVIEWS = 3;

export function sellerLevel(input: {
  itemsSold: number;
  ratingAvg?: number | null;
  ratingCount?: number | null;
}): SellerLevel {
  const sold = Math.max(0, input.itemsSold || 0);
  const goodReviews =
    (input.ratingCount ?? 0) >= TOP_MIN_REVIEWS &&
    (input.ratingAvg ?? 0) >= TOP_MIN_RATING;
  let level = SELLER_LEVELS[0];
  for (const l of SELLER_LEVELS) {
    if (sold < l.minSales) break;
    if (l.key === "top" && !goodReviews) break;
    level = l;
  }
  return level;
}

/** What is left before the next level, or null at the top. */
export function nextLevelHint(input: {
  itemsSold: number;
  ratingAvg?: number | null;
  ratingCount?: number | null;
}): { next: SellerLevel; salesLeft: number; needsReviews: boolean } | null {
  const current = sellerLevel(input);
  const idx = SELLER_LEVELS.findIndex((l) => l.key === current.key);
  const next = SELLER_LEVELS[idx + 1];
  if (!next) return null;
  const sold = Math.max(0, input.itemsSold || 0);
  const needsReviews =
    next.key === "top" &&
    !(
      (input.ratingCount ?? 0) >= TOP_MIN_REVIEWS &&
      (input.ratingAvg ?? 0) >= TOP_MIN_RATING
    );
  return { next, salesLeft: Math.max(0, next.minSales - sold), needsReviews };
}

/** Whether the level is above another, for "you levelled up" moments. */
export function levelIndex(key: SellerLevelKey): number {
  return SELLER_LEVELS.findIndex((l) => l.key === key);
}
