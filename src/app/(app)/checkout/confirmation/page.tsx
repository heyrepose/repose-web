"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { Check, X } from "lucide-react";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderStatusChip } from "@/components/orders/order-status";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";
import { formatAed } from "@/lib/utils";
import { getChatSocket } from "@/lib/socket";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";

type OrderDetail = {
  id: string;
  status: string;
  totalAed: string;
  items?: Array<{
    listing: { title: string; mainImageUrl?: string | null };
    priceAed: string;
  }>;
  address?: {
    name?: string | null;
    line1: string;
    city: string;
    emirate: string;
  };
};

function ConfirmationInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [retrying, setRetrying] = useState(false);

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["order", orderId],
    enabled: Boolean(orderId),
    queryFn: () => apiFetch<OrderDetail>(`/orders/${orderId}`),
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING_PAYMENT" ? 2000 : false,
  });

  const pendingNow = data?.status === "PENDING_PAYMENT";

  // Stripe's webhook is the primary signal, but it can lag (or not be forwarded yet in local
  // dev). While the order is still pending, ask the API to check with Stripe directly —
  // server-to-server, so it never trusts anything in this browser.
  useEffect(() => {
    if (!orderId || !pendingNow) return;
    let cancelled = false;
    const sync = async () => {
      try {
        const res = await apiFetch<{ status: string }>(
          `/payments/orders/${orderId}/sync`,
          { method: "POST" },
        );
        if (!cancelled && res.status !== "PENDING_PAYMENT") {
          await queryClient.invalidateQueries({ queryKey: ["order", orderId] });
        }
      } catch {
        /* keep polling the order; the webhook may still arrive */
      }
    };
    void sync();
    const id = window.setInterval(sync, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [orderId, pendingNow, queryClient]);

  async function retryPayment() {
    if (!orderId) return;
    setRetrying(true);
    try {
      const res = await apiFetch<{ url: string }>("/payments/checkout", {
        method: "POST",
        body: JSON.stringify({ orderId }),
      });
      window.location.assign(res.url);
    } catch (e) {
      setRetrying(false);
      if (
        e instanceof ApiError &&
        e.errorCode === "PAYMENT_ORDER_NOT_PENDING"
      ) {
        // Expired/cancelled (or already paid) — the order can't be paid again.
        void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
        toast(
          "This checkout has ended. Start again from the item page.",
          "default",
        );
      } else {
        toast("Could not restart payment.", "error", e);
      }
    }
  }

  useEffect(() => {
    sessionStorage.removeItem("repose_checkout");
    sessionStorage.removeItem("repose_checkout_listing");
  }, []);

  useEffect(() => {
    if (!orderId) return;
    const socket = getChatSocket();
    if (!socket) return;
    const handler = (payload: { orderId?: string }) => {
      if (payload.orderId === orderId) {
        void queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      }
    };
    socket.on("order:status_changed", handler);
    return () => {
      socket.off("order:status_changed", handler);
    };
  }, [orderId, queryClient]);

  if (!orderId) {
    return <p className="text-sm text-muted">Missing order id.</p>;
  }

  if (isLoading || !data) {
    return (
      <div className="flex flex-col items-center gap-3 py-12">
        <Spinner />
        <p className="text-sm text-muted">Confirming payment…</p>
      </div>
    );
  }

  const pending = data.status === "PENDING_PAYMENT";
  const cancelled = data.status === "CANCELLED";

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6">
      <CheckoutSteps current={pending ? 1 : cancelled ? 1 : 3} />

      <div className="overflow-hidden rounded-card border border-card-border bg-surface shadow-card">
        <div className="flex flex-col items-center gap-3 bg-tint px-5 py-8 text-center">
          <div className="flex h-20 w-20 animate-scale-in items-center justify-center rounded-full bg-primary text-surface ring-8 ring-accent-soft">
            {pending ? (
              <Spinner className="border-surface border-t-surface" />
            ) : cancelled ? (
              <X className="h-10 w-10" strokeWidth={2.5} />
            ) : (
              <Check className="h-10 w-10" strokeWidth={2.5} />
            )}
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight md:text-3xl">
            {pending
              ? "Processing payment…"
              : cancelled
                ? "Payment not completed"
                : "Order confirmed"}
          </h1>
          <p className="max-w-sm text-sm text-text">
            {pending
              ? "We're confirming your payment with Stripe. This usually takes a few seconds — if you left the payment page early, you can try again below."
              : cancelled
                ? "You haven't been charged. This checkout has ended — start again from the item page."
                : "Thank you for your purchase. The seller has been notified to ship your item."}
          </p>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">
              Order #{data.id.slice(0, 8).toUpperCase()}
            </p>
            <OrderStatusChip status={data.status} />
          </div>

          {data.items?.length ? (
            <ul className="flex flex-col gap-3 border-t border-card-border pt-4">
              {data.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3">
                  <div className="relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-card bg-accent-soft">
                    {item.listing.mainImageUrl ? (
                      <Image
                        src={item.listing.mainImageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : null}
                  </div>
                  <span className="line-clamp-2 flex-1 text-sm font-semibold">
                    {item.listing.title}
                  </span>
                  <span className="text-sm tabular-nums">
                    {formatAed(item.priceAed)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex items-baseline justify-between border-t border-card-border pt-4">
            <span className="text-sm font-bold">
              {pending || cancelled ? "Total" : "Total paid"}
            </span>
            <span className="text-xl font-bold tabular-nums">
              {formatAed(data.totalAed)}
            </span>
          </div>

          {data.address && !cancelled ? (
            <div className="border-t border-card-border pt-4 text-sm">
              <p className="font-bold">Delivering to</p>
              <p className="mt-1 text-muted">
                {[
                  data.address.name,
                  data.address.line1,
                  data.address.city,
                  data.address.emirate,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {!pending && !cancelled ? (
        <div className="rounded-card border border-card-border bg-surface p-5 shadow-card">
          <h2 className="text-base font-bold">What happens next</h2>
          <ol className="mt-3 flex flex-col gap-3">
            {[
              "The seller ships your item and adds the tracking number.",
              "You receive it and check it matches the listing.",
              "You confirm receipt, and the seller gets paid.",
            ].map((text, i) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span className="text-text">{text}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        {!cancelled ? (
          <Link href={`/orders/${data.id}`} className="w-full">
            <Button className="w-full">Track order</Button>
          </Link>
        ) : null}
        {pending ? (
          <>
            <Button
              variant="outline"
              className="w-full"
              disabled={retrying}
              onClick={() => void retryPayment()}
            >
              {retrying ? <Spinner className="h-4 w-4" /> : null}
              Retry payment
            </Button>
            <button
              type="button"
              className="min-h-[44px] text-sm font-bold text-primary underline-offset-2 hover:underline"
              onClick={() => refetch()}
            >
              Refresh status
            </button>
          </>
        ) : null}
        <Link
          href="/search"
          className="py-2 text-center text-sm font-semibold text-muted hover:text-primary"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      }
    >
      <ConfirmationInner />
    </Suspense>
  );
}
