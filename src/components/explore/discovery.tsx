"use client";

import { useQueries, useQuery } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import Link from "next/link";
import { ChevronDown, Clock, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import type { ProductCardItem } from "@repose/api-types";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { categoryIcon } from "@/lib/category-icons";
import {
  clearRecentSearches,
  getRecentSearches,
  trackRecentSearch,
} from "@/lib/history";
import { cn } from "@/lib/utils";

type Category = { slug: string; name: string };

const FALLBACK_TRENDING = ["Leather", "Silk", "Blazer", "Loafers", "Burberry"];

/** A photo tile per category, using its newest item. */
function CategoryTiles({ categories }: { categories: Category[] }) {
  const previews = useQueries({
    queries: categories.map((c) => ({
      queryKey: ["category-preview", c.slug],
      queryFn: async () => {
        const res = await apiFetchWithMeta<ProductCardItem[]>(
          `/search?category=${c.slug}&sort=newest&limit=1`,
          { skipAuth: true },
        );
        return {
          image: res.data[0]?.mainImageUrl ?? null,
          count: Number(res.meta?.resultCount ?? 0),
        };
      },
      staleTime: 5 * 60_000,
    })),
  });

  return (
    <div id="explore-categories">
      <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 md:mx-0 md:grid md:grid-cols-5 md:px-0">
        {categories.length
          ? categories.map((c, i) => {
              const preview = previews[i]?.data;
              const Icon = categoryIcon(c.slug);
              return (
                <li key={c.slug} className="w-32 shrink-0 snap-start md:w-auto">
                  <Link
                    href={`/search?category=${c.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-card bg-accent-soft md:aspect-[16/9]"
                  >
                    {preview?.image ? (
                      <Image
                        src={preview.image}
                        alt=""
                        fill
                        sizes="(max-width: 768px) 128px, 20vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-primary">
                        <Icon className="h-10 w-10" strokeWidth={1.25} />
                      </span>
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-[rgba(0,0,0,0.6)] px-3 py-2 text-surface">
                      <span className="block text-sm font-bold">{c.name}</span>
                      {preview ? (
                        <span className="block text-[11px]">
                          {preview.count}{" "}
                          {preview.count === 1 ? "piece" : "pieces"}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                </li>
              );
            })
          : Array.from({ length: 5 }).map((_, i) => (
              <li key={i} className="w-32 shrink-0 md:w-auto">
                <Skeleton className="aspect-[4/5] w-full md:aspect-[16/9]" />
              </li>
            ))}
      </ul>
    </div>
  );
}

/** A slim chip inside a full-size tap area. */
const TAP = "group flex min-h-[44px] shrink-0 items-center";
const CHIP =
  "inline-flex h-8 items-center gap-1.5 rounded-pill border border-card-border bg-surface px-3 text-xs font-semibold transition-colors group-hover:border-primary group-hover:bg-accent-soft";

/**
 * One slim row above the results before anyone has searched or filtered, so
 * listings show straight away. Categories open on request.
 */
export function Discovery({ categories }: { categories: Category[] }) {
  const [recent, setRecent] = useState<string[]>([]);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setRecent(getRecentSearches()), []);

  const { data: feed } = useQuery({
    queryKey: ["feed", "home", "tags"],
    queryFn: () =>
      apiFetch<{ trendingTags?: string[] }>("/feed/home", { skipAuth: true }),
    staleTime: 60_000,
  });
  const trending = feed?.trendingTags?.length
    ? feed.trendingTags
    : FALLBACK_TRENDING;

  const term = (value: string, Icon: typeof Clock, kind: string) => (
    <Link
      key={`${kind}-${value}`}
      href={`/search?q=${encodeURIComponent(value)}&sort=relevance`}
      onClick={() => trackRecentSearch(value)}
      aria-label={`${kind} search: ${value}`}
      className={TAP}
    >
      <span className={CHIP}>
        <Icon className="h-3.5 w-3.5 text-muted" aria-hidden />
        {value}
      </span>
    </Link>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="explore-categories"
          onClick={() => setExpanded((open) => !open)}
          className={TAP}
        >
          <span
            className={cn(
              CHIP,
              "border-primary text-primary",
              expanded && "bg-accent-soft",
            )}
          >
            Categories
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                expanded && "rotate-180",
              )}
              aria-hidden
            />
          </span>
        </button>
        <span className="h-5 w-px shrink-0 bg-card-border" aria-hidden />
        <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
          {recent.slice(0, 3).map((v) => term(v, Clock, "Recent"))}
          {recent.length ? (
            <button
              type="button"
              aria-label="Clear recent searches"
              onClick={() => {
                clearRecentSearches();
                setRecent([]);
              }}
              className="min-h-[44px] shrink-0 px-1 text-xs font-semibold text-primary hover:underline"
            >
              Clear
            </button>
          ) : null}
          {trending.map((v) => term(v, TrendingUp, "Trending"))}
        </div>
      </div>
      {expanded ? <CategoryTiles categories={categories} /> : null}
    </div>
  );
}
