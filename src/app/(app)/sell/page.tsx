"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, ImageOff } from "lucide-react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductCardItem } from "@repose/api-types";
import { SellShell, SellTip } from "@/components/sell/sell-shell";
import { Button } from "@/components/ui/button";
import { LoadError } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { categoryIcon } from "@/lib/category-icons";
import { cn } from "@/lib/utils";

type Category = { id: string; name: string; slug: string };

type DraftItem = ProductCardItem & { status?: string };

/** The first step a draft hasn't finished. */
function continueHref(item: DraftItem): string {
  if (!item.title) return `/sell/${item.id}/details`;
  if (!item.priceAed || !item.condition) {
    return `/sell/${item.id}/condition-price`;
  }
  if (!item.mainImageUrl) return `/sell/${item.id}/photos`;
  return `/sell/${item.id}/checkout`;
}

export default function SellStartPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    data: categories,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiFetch<Category[]>("/categories", { skipAuth: true }),
  });

  const { data: drafts } = useQuery({
    queryKey: ["my-listings", "DRAFT"],
    queryFn: () =>
      apiFetch<DraftItem[]>("/users/me/listings?status=DRAFT&limit=5"),
  });

  async function startDraft() {
    if (!selected) return;
    setSubmitting(true);
    try {
      const listing = await apiFetch<{ id: string }>("/listings", {
        method: "POST",
        body: JSON.stringify({ categoryId: selected }),
      });
      router.push(`/sell/${listing.id}/details`);
    } catch (e) {
      toast("Could not start listing.", "error", e);
      setSubmitting(false);
    }
  }

  return (
    <SellShell
      step={1}
      title="Sell an item"
      description="Listing is free. Choose a category to begin."
      aside={
        <SellTip title="How it works">
          <ul>
            <li>Describe your item and set your price.</li>
            <li>Add up to 5 photos, then preview and publish.</li>
            <li>When it sells, ship it. We take 10% from the sale.</li>
          </ul>
        </SellTip>
      }
      actions={
        <Button
          className="flex-1"
          disabled={submitting || !selected}
          onClick={startDraft}
        >
          {submitting ? <Spinner className="h-4 w-4" /> : null}
          {selected ? "Continue" : "Choose a category"}
        </Button>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : error ? (
        <LoadError
          message="Could not load categories."
          onRetry={() => void refetch()}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {(categories ?? [])
            .filter((c) => c.slug !== "kids")
            .map((c) => {
              const Icon = categoryIcon(c.slug);
              const chosen = selected === c.id;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => setSelected(c.id)}
                    className={cn(
                      "relative flex h-28 w-full flex-col items-center justify-center gap-2 rounded-[20px] border-2 text-sm font-semibold transition-colors",
                      chosen
                        ? "border-primary bg-tint text-primary"
                        : "border-transparent bg-bg hover:border-primary/40",
                    )}
                  >
                    {chosen ? (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-surface">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    ) : null}
                    <Icon
                      className="h-7 w-7 text-primary"
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    {c.name}
                  </button>
                </li>
              );
            })}
        </ul>
      )}

      {drafts?.length ? (
        <section className="mt-10">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              Finish a draft
            </h2>
            <Link
              href="/profile/listings"
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="mt-2 flex flex-col gap-2">
            {drafts.slice(0, 3).map((d) => (
              <li key={d.id}>
                <Link
                  href={continueHref(d)}
                  className="flex items-center gap-3 rounded-[16px] bg-bg p-2.5 transition-colors hover:bg-tint"
                >
                  <span className="relative flex h-14 w-[45px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-accent-soft text-muted">
                    {d.mainImageUrl ? (
                      <Image
                        src={d.mainImageUrl}
                        alt=""
                        fill
                        sizes="45px"
                        className="object-cover"
                      />
                    ) : (
                      <ImageOff className="h-4 w-4" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {d.title || "Untitled draft"}
                  </span>
                  <span className="shrink-0 text-xs font-bold text-primary">
                    Continue
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </SellShell>
  );
}
