"use client";

import type { ProductCardItem } from "@repose/api-types";
import { Heart, ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ConditionBadge } from "./condition-badge";
import { PriceTag } from "./price-tag";
import { RareFindBadge, SoldOverlay } from "./badges";
import { cn } from "@/lib/utils";

type Props = {
  item: ProductCardItem;
  onSave?: (id: string) => void;
  saved?: boolean;
  className?: string;
};

export function ProductCard({ item, onSave, saved, className }: Props) {
  const sold = item.status === "SOLD";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-card-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.08)]",
        className,
      )}
    >
      <Link href={`/listing/${item.id}`} className="flex flex-1 flex-col">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-accent-soft">
          {item.mainImageUrl ? (
            <Image
              src={item.mainImageUrl}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1280px) 25vw, 280px"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted">
              <ImageOff className="h-6 w-6" aria-label="No photo" />
            </div>
          )}
          {sold ? <SoldOverlay /> : null}
          {item.isFeatured && !sold ? (
            <div className="absolute left-2 top-2">
              <RareFindBadge />
            </div>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          {item.brand ? (
            <p className="line-clamp-1 text-[11px] font-bold uppercase tracking-widest text-text">
              {item.brand}
            </p>
          ) : null}
          <h3
            className={cn(
              "line-clamp-1 text-sm leading-snug",
              item.brand ? "text-muted" : "text-text",
            )}
          >
            {item.title || "Untitled"}
          </h3>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
            <PriceTag priceAed={item.priceAed} className="text-lg" />
            <ConditionBadge condition={item.condition} />
          </div>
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
            "absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-primary shadow-card transition-transform hover:scale-110",
            saved && "animate-heart",
          )}
        >
          <Heart
            className={cn("h-5 w-5", saved && "fill-primary")}
            strokeWidth={1.75}
          />
        </button>
      ) : null}
    </article>
  );
}
