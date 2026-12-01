"use client";

import { useState } from "react";
import { useSwipe } from "@/lib/use-swipe";
import { cn } from "@/lib/utils";

type Props = { images: Array<{ url: string; sortOrder: number }> };

/** The seller's photos as buyers will browse them: swipe or tap a thumbnail. */
export function PreviewPhotos({ images }: Props) {
  const sorted = [...images].sort((a, b) => a.sortOrder - b.sortOrder);
  const [index, setIndex] = useState(0);
  const swipe = useSwipe((step) =>
    setIndex((i) => (i + step + sorted.length) % sorted.length),
  );
  const current = sorted[index] ?? sorted[0];

  return (
    <div>
      <div
        className="aspect-[4/5] w-full touch-pan-y bg-accent-soft"
        {...swipe.handlers}
      >
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.url}
            alt={`Photo ${index + 1} of ${sorted.length}`}
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            No photo
          </div>
        )}
      </div>
      {sorted.length > 1 ? (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3">
          {sorted.map((img, i) => (
            <button
              key={img.url}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "h-16 w-[52px] shrink-0 overflow-hidden rounded-card border-2",
                i === index ? "border-primary" : "border-transparent opacity-60",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
