"use client";

import { Confetti } from "@/components/ui/confetti";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Image from "@/components/ui/image";
import { Check, X } from "lucide-react";
import { CheckoutSteps } from "@/components/checkout/checkout-steps";
import { OrderStatusChip } from "@/components/orders/order-status";
import { ApiError, apiFetch } from "@/lib/api-client";
import { useToast } from "@/components/ui/toast";
import { cn, formatAed } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { PageLoader } from "@/components/ui/loading";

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
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      {!pending && !cancelled ? <Confetti onceKey={`order-${orderId}`} /> : null}
      <CheckoutSteps current={pending ? 1 : cancelled ? 1 : 3} />

      <div className="overflow-hidden rounded-[28px] border border-card-border bg-surface">
        <div
          className={cn(
            "flex flex-col items-center gap-3 px-6 py-10 text-center md:py-12",
            pending
              ? "bg-[#fdf6e6]"
              : cancelled
                ? "bg-[#fbeeec]"
                : "bg-tint",
          )}
        >
          <div
            className={cn(
              "flex h-20 w-20 animate-scale-in items-center justify-center rounded-full text-surface ring-8 md:h-24 md:w-24",
              pending
                ? "bg-[#b7791f] ring-[#f6e3bd]"
                : cancelled
                  ? "bg-[#b4321f] ring-[#f6d5cf]"
                  : "bg-primary ring-accent-soft",
            )}
          >
            {pending ? (
              <Spinner className="border-surface border-t-surface" />
            ) : cancelled ? (
              <X className="h-10 w-10" strokeWidth={2.5} />
            ) : (
              <Check className="h-10 w-10" strokeWidth={2.5} />
            )}
          </div>
          <h1 className="mt-3 text-[28px] font-semibold leading-tight tracking-tight md:text-[36px]">
            {pending
              ? "Processing payment…"
              : cancelled
                ? "Payment not completed"
                : "Order confirmed"}
          </h1>
          <p className="max-w-md text-[15px] leading-relaxed text-text">
            {pending
              ? "We're confirming your payment with Stripe. This usually takes a few seconds — if you left the payment page early, you can try again below."
              : cancelled
                ? "You haven't been charged. This checkout has ended — start again from the item page."
                : "Thank you for your purchase. The seller has been notified to ship your item."}
          </p>
        </div>

        <div className="flex flex-col gap-4 p-6 md:p-8">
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
                  <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-[14px] bg-[#ebe6dc]">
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
            <span className="text-2xl font-bold tracking-tight text-primary tabular-nums">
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
        <div className="rounded-[24px] border border-card-border bg-surface p-6 md:p-8">
          <h2 className="text-lg font-semibold tracking-tight">What happens next</h2>
          <ol className="mt-4 flex flex-col gap-4">
            {[
              "The seller ships your item and adds the tracking number.",
              "You receive it and check it matches the listing.",
              "You confirm receipt, and the seller gets paid.",
            ].map((text, i) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-surface">
                  {i + 1}
                </span>
                <span className="text-text">{text}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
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
        <PageLoader />
      }
    >
      <ConfirmationInner />
    </Suspense>
  );
}
