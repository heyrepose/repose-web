"use client";

import type { ListingCondition, ProductCardItem } from "@repose/api-types";
import { Heart, ImageOff, Star } from "lucide-react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { SoldOverlay } from "./badges";
import { cn } from "@/lib/utils";

type Props = {
  item: ProductCardItem;
  onSave?: (id: string) => void;
  saved?: boolean;
  className?: string;
};

const CONDITION_PILL: Record<
  ListingCondition,
  { label: string; className: string }
> = {
  NEW_WITH_TAGS: {
    label: "NEW W/ TAGS",
    className: "bg-[#b8e356] text-[#1a3a1e]",
  },
  NEW_WITHOUT_TAGS: {
    label: "NEW",
    className: "bg-[#d6e4da] text-[#1a3a1e]",
  },
  VERY_GOOD: {
    label: "VERY GOOD",
    className: "bg-[#f5f3ee]/95 text-[#222c23]",
  },
  GOOD: {
    label: "GOOD",
    className: "bg-[#f5f3ee]/95 text-[#222c23]",
  },
  SATISFACTORY: {
    label: "SATISFACTORY",
    className: "bg-[#e6dfd1]/95 text-[#3f382e]",
  },
};

function formatCardPrice(priceAed: string | number): string {
  const n = typeof priceAed === "string" ? Number(priceAed) : priceAed;
  if (Number.isNaN(n)) return String(priceAed);
  return Number.isInteger(n)
    ? n.toLocaleString("en-US")
    : n.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

function getDisplayRating(item: ProductCardItem): number | null {
  const raw = item.ratingAvg ?? item.seller?.ratingAvg;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function ProductCard({ item, onSave, saved, className }: Props) {
  const sold = item.status === "SOLD";
  const pill = CONDITION_PILL[item.condition] ?? CONDITION_PILL.GOOD;
  const rating = getDisplayRating(item);

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <Link
        href={`/listing/${item.id}`}
        className="flex flex-1 flex-col transition-transform duration-150 active:scale-[0.985]"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-[#ebe6dc] md:rounded-[14px]">
          {item.mainImageUrl ? (
            <Image
              src={item.mainImageUrl}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 280px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted">
              <ImageOff className="h-6 w-6" aria-label="No photo" />
            </div>
          )}

          {sold ? <SoldOverlay /> : null}

          {!sold ? (
            <span
              className={cn(
                "absolute left-2.5 top-2.5 rounded-[5px] px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide shadow-sm",
                pill.className,
              )}
            >
              {pill.label}
            </span>
          ) : null}

          {!sold && (rating != null || item.isFeatured) ? (
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-[6px] bg-[#1a1a1a]/90 px-2 py-1 text-[11px] font-semibold leading-none text-white">
              <Star className="h-3 w-3 fill-white" aria-hidden />
              {rating != null ? rating.toFixed(1) : "Rare"}
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-0.5 pt-2.5">
          {item.brand ? (
            <p className="line-clamp-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8d8272]">
              {item.brand}
            </p>
          ) : null}
          <h3 className="line-clamp-1 text-sm font-medium leading-snug text-[#1c2b1e]">
            {item.title || "Untitled"}
          </h3>
          <p className="mt-0.5 flex items-baseline gap-1">
            <span className="text-[15px] font-bold tracking-tight text-[#1f4425] tabular-nums">
              {formatCardPrice(item.priceAed)}
            </span>
            <span className="text-[11px] font-medium uppercase text-[#7c7467]">
              AED
            </span>
          </p>
        </div>
      </Link>

      {onSave && !sold ? (
        <button
          type="button"
          aria-label={saved ? "Remove from saved" : "Save listing"}
          onClick={(e) => {
            e.preventDefault();
            onSave(item.id);
          }}
          className={cn(
            "absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#1f4425] shadow-sm backdrop-blur-sm transition-transform hover:scale-110",
            saved && "animate-heart",
          )}
        >
          <Heart
            className={cn("h-4 w-4", saved && "fill-[#1f4425]")}
            strokeWidth={1.85}
          />
        </button>
      ) : null}
    </article>
  );
}
