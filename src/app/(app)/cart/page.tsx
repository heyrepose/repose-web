"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { useCart, type CartResponse } from "@/lib/cart";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { TrendingRail } from "@/components/product/recommendation-rails";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Heart, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useState } from "react";
import { PageLoader } from "@/components/ui/loading";

export default function CartPage() {
  const { data: cart, isLoading, error } = useCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [removeId, setRemoveId] = useState<string | null>(null);

  const remove = useMutation({
    mutationFn: (listingId: string) =>
      apiFetch(`/cart/items/${listingId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      setRemoveId(null);
      toast("Removed from bag", "success");
    },
    onError: (e) => toast("Could not remove item", "error", e),
  });

  const move = useMutation({
    mutationFn: (listingId: string) =>
      apiFetch<CartResponse>(`/cart/items/${listingId}/move-to-saved`, {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["saved"] });
      toast("Moved to saved", "success");
    },
    onError: (e) => toast("Could not move item", "error", e),
  });

  if (isLoading) {
    return (
      <PageLoader />
    );
  }

  if (error) {
    return <p className="text-sm text-muted">Could not load your bag.</p>;
  }

  const empty = !cart || cart.itemCount === 0;
  const availableItems = (cart?.groups ?? [])
    .flatMap((group) => group.items)
    .filter((item) => item.isAvailable);
  const bagValue = availableItems.reduce(
    (sum, item) => sum + Number(item.listing.priceAed ?? 0),
    0,
  );

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pt-2 md:pt-4">
      <PageHeader
        title="Your bag"
        subtitle={
          empty
            ? undefined
            : `${cart.itemCount} ${cart.itemCount === 1 ? "piece" : "pieces"} · each is checked out separately`
        }
      />

      {empty ? (
        <>
          <EmptyState
            icon={<ShoppingBag className="h-8 w-8 text-primary" />}
            title="Your bag is empty"
            description="Save pieces you love, or browse curated closets."
            action={
              <Link
                href="/search"
                className="inline-flex min-h-[52px] items-center justify-center rounded-pill bg-primary px-6 text-sm font-medium text-surface"
              >
                Start browsing
              </Link>
            }
          />
          <TrendingRail title="Inspired for you" />
        </>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-2">
            {cart.groups.map((group) => (
              <section key={group.seller.id}>
                <ul className="flex flex-col gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item.listingId}
                      className={
                        "relative flex gap-3 rounded-[16px] border border-card-border bg-surface p-3 sm:gap-4 " +
                        (!item.isAvailable ? "opacity-60" : "")
                      }
                    >
                      <Link
                        href={`/listing/${item.listingId}`}
                        className="relative aspect-[4/5] w-[72px] shrink-0 self-start overflow-hidden rounded-[10px] bg-[#ebe6dc] sm:w-20"
                      >
                        {item.listing.mainImageUrl ? (
                          <Image
                            src={item.listing.mainImageUrl}
                            alt=""
                            fill
                            className="object-cover"
                            sizes="80px"
                          />
                        ) : null}
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/listing/${item.listingId}`}
                            className="line-clamp-1 pr-1 text-sm font-semibold leading-snug hover:text-primary"
                          >
                            {item.listing.title ?? "Listing"}
                          </Link>
                          <div className="-mr-1.5 -mt-1.5 flex shrink-0">
                            {item.isAvailable ? (
                              <button
                                type="button"
                                aria-label="Save for later"
                                title="Save for later"
                                className="flex h-8 w-8 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent-soft"
                                disabled={move.isPending}
                                onClick={() => move.mutate(item.listingId)}
                              >
                                <Heart className="h-4 w-4" strokeWidth={1.75} />
                              </button>
                            ) : null}
                            <button
                              type="button"
                              aria-label="Remove from bag"
                              title="Remove"
                              className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                              disabled={remove.isPending}
                              onClick={() => setRemoveId(item.listingId)}
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>

                        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted">
                          <span>Sold by</span>
                          <Link
                            href={
                              group.seller.username
                                ? `/seller/${group.seller.username}`
                                : "#"
                            }
                            className="font-semibold text-text hover:text-primary"
                          >
                            @{group.seller.username ?? "seller"}
                          </Link>
                          {!item.isAvailable ? (
                            <span>· No longer available</span>
                          ) : null}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                          <p className="text-base font-bold tracking-tight text-primary tabular-nums">
                            {formatAed(item.listing.priceAed ?? "0")}
                          </p>
                          {item.isAvailable ? (
                            <Link
                              href={`/checkout?listingId=${item.listingId}`}
                              className="inline-flex min-h-[36px] items-center justify-center rounded-pill bg-primary px-5 text-[13px] font-semibold text-surface transition-shadow hover:shadow-[0_6px_16px_rgba(38,74,46,0.28)]"
                              onClick={() => {
                                sessionStorage.setItem(
                                  "repose_checkout_listing",
                                  JSON.stringify({
                                    listingId: item.listingId,
                                    priceAed: item.listing.priceAed ?? "0",
                                  }),
                                );
                              }}
                            >
                              Checkout
                            </Link>
                          ) : (
                            <Button size="sm" className="min-h-[36px] px-4" disabled>
                              Unavailable
                            </Button>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="flex flex-col gap-4 rounded-[20px] border border-card-border bg-surface p-5 lg:sticky lg:top-[calc(var(--app-header-height,8rem)+1.5rem)]">
            <h2 className="text-base font-semibold tracking-tight">Bag summary</h2>
            <dl className="flex flex-col gap-2.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Available pieces</dt>
                <dd className="tabular-nums">{availableItems.length}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 border-t border-card-border pt-3">
                <dt className="font-semibold">Bag value</dt>
                <dd className="text-xl font-bold tracking-tight tabular-nums">
                  {formatAed(String(bagValue))}
                </dd>
              </div>
            </dl>
            <p className="text-[13px] leading-relaxed text-muted">
              Each piece comes from its own seller, so you check out one at a
              time. Payment and shipping stay linked to that seller.
            </p>
            <div className="flex gap-2.5 rounded-[12px] bg-tint p-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-text">
                <strong className="text-text">Buyer protection.</strong> Your
                payment is held until you confirm delivery.
              </p>
            </div>
            <Link
              href="/search"
              className="flex min-h-[42px] items-center justify-center rounded-pill border-[1.5px] border-primary text-sm font-semibold text-primary hover:bg-tint"
            >
              Continue shopping
            </Link>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={!!removeId}
        onClose={() => setRemoveId(null)}
        onConfirm={() => {
          if (removeId) remove.mutate(removeId);
        }}
        title="Remove from bag?"
        description="This item will be removed from your shopping bag."
        confirmLabel="Remove"
        destructive
        busy={remove.isPending}
      />
    </div>
  );
}
