"use client";

import Image from "next/image";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import { useCart, type CartResponse } from "@/lib/cart";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { TrendingRail } from "@/components/product/recommendation-rails";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ShieldCheck, ShoppingBag } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { useState } from "react";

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
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-muted">Could not load your bag.</p>;
  }

  const empty = !cart || cart.itemCount === 0;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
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
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex min-w-0 flex-col gap-6">
            {cart.groups.map((group) => (
              <section key={group.seller.id} className="flex flex-col gap-3">
                <Link
                  href={
                    group.seller.username
                      ? `/seller/${group.seller.username}`
                      : "#"
                  }
                  className="text-sm font-bold text-primary"
                >
                  @{group.seller.username ?? "seller"}
                </Link>
                <ul className="flex flex-col gap-3">
                  {group.items.map((item) => (
                    <li
                      key={item.listingId}
                      className={
                        "flex flex-col gap-4 rounded-card border border-card-border bg-surface p-4 shadow-card sm:flex-row sm:items-stretch " +
                        (!item.isAvailable ? "opacity-60" : "")
                      }
                    >
                      <div className="flex min-w-0 flex-1 gap-3">
                        <Link
                          href={`/listing/${item.listingId}`}
                          className="relative aspect-[4/5] w-24 shrink-0 self-start overflow-hidden rounded-card bg-accent-soft sm:w-28"
                        >
                          {item.listing.mainImageUrl ? (
                            <Image
                              src={item.listing.mainImageUrl}
                              alt=""
                              fill
                              className="object-cover"
                              sizes="112px"
                            />
                          ) : null}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/listing/${item.listingId}`}
                            className="line-clamp-2 text-base font-semibold"
                          >
                            {item.listing.title ?? "Listing"}
                          </Link>
                          <p className="mt-1 text-lg font-bold">
                            {formatAed(item.listing.priceAed ?? "0")}
                          </p>
                          {!item.isAvailable ? (
                            <p className="mt-1 text-xs text-muted">
                              No longer available
                            </p>
                          ) : (
                            <p className="mt-1 text-xs text-muted">
                              One of a kind · buy on its own
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-3">
                            <button
                              type="button"
                              className="min-h-[44px] text-xs font-semibold text-muted underline-offset-2 hover:underline"
                              disabled={remove.isPending}
                              onClick={() => setRemoveId(item.listingId)}
                            >
                              Remove
                            </button>
                            {item.isAvailable ? (
                              <button
                                type="button"
                                className="min-h-[44px] text-xs font-semibold text-primary underline-offset-2 hover:underline"
                                disabled={move.isPending}
                                onClick={() => move.mutate(item.listingId)}
                              >
                                Save for later
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      {item.isAvailable ? (
                        <div className="flex shrink-0 items-end sm:flex-col sm:justify-end">
                          <Link
                            href={`/checkout?listingId=${item.listingId}`}
                            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-pill bg-primary px-8 text-sm font-bold text-surface transition-shadow hover:shadow-[0_6px_16px_rgba(38,74,46,0.28)] sm:w-auto"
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
                        </div>
                      ) : (
                        <Button className="w-full sm:w-auto" disabled>
                          Unavailable
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <aside className="flex flex-col gap-4 rounded-card border border-card-border bg-surface p-5 shadow-card lg:sticky lg:top-32">
            <h2 className="text-base font-bold">How checkout works</h2>
            <p className="text-sm text-muted">
              Each piece comes from its own seller, so you check out one at a
              time. Payment and shipping stay linked to that seller.
            </p>
            <div className="flex gap-3 rounded-card bg-tint p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-text">
                <strong className="text-text">Buyer protection.</strong> Your
                payment is held until you confirm delivery.
              </p>
            </div>
            <Link
              href="/search"
              className="flex min-h-[48px] items-center justify-center rounded-pill border-[1.5px] border-primary text-sm font-bold text-primary hover:bg-tint"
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
