import { BadgeCheck, Crown, Sprout, Star, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { sellerLevel, type SellerLevelKey } from "@/lib/seller-level";

const ICONS: Record<SellerLevelKey, LucideIcon> = {
  new: Sprout,
  rising: Star,
  trusted: BadgeCheck,
  top: Crown,
};

/** A small pill showing the seller's level. The top level gets a one-time sheen. */
export function LevelBadge({
  itemsSold,
  ratingAvg,
  ratingCount,
  className,
}: {
  itemsSold: number;
  ratingAvg?: number | null;
  ratingCount?: number | null;
  className?: string;
}) {
  const level = sellerLevel({ itemsSold, ratingAvg, ratingCount });
  const Icon = ICONS[level.key];
  const high = level.key === "trusted" || level.key === "top";
  return (
    <span
      className={cn(
        "relative inline-flex min-h-[28px] items-center gap-1.5 overflow-hidden rounded-pill px-3 text-xs font-semibold",
        high ? "bg-primary text-surface" : "bg-accent-soft text-primary",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {level.label}
      {level.key === "top" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/30"
          style={{ animation: "sheen 1400ms 400ms ease-out 1 both" }}
        />
      ) : null}
    </span>
  );
}
