"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { apiFetch, ApiError } from "@/lib/api-client";
import { formatAed, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { OrderStatusTimeline } from "@/components/orders/order-status-timeline";
import { LeaveReview } from "@/components/orders/leave-review";
import { useAuth } from "@/lib/hooks";
import { Copy, MapPin, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { copyText } from "@/lib/copy-text";
import { PageHeader } from "@/components/ui/page-header";
import {
  OrderStatusChip,
  formatDate,
  formatDateTime,
  orderStatusLabel,
} from "@/components/orders/order-status";
import { PageLoader } from "@/components/ui/loading";

type OrderDetail = {
  id: string;
  status: string;
  buyerId?: string;
  subtotalAed: string;
  commissionAed: string;
  totalAed: string;
  items: Array<{
    sellerId?: string;
    listing: { id: string; title: string; mainImageUrl?: string | null };
    priceAed: string;
  }>;
  address?: {
    name?: string | null;
    line1: string;
    city: string;
    emirate: string;
    phone?: string | null;
  };
  courierName?: string | null;
  trackingNumber?: string | null;
  statusHistory?: Array<{ status: string; createdAt: string }>;
  paidAt?: string | null;
  shipByAt?: string | null;
  shipTimeoutDays?: number;
};

const COURIERS = ["Aramex", "Emirates Post", "Fetchr", "Quiqup", "Other"];

const DISPUTE_REASONS = [
  { value: "ITEM_NOT_AS_DESCRIBED", label: "Not as described" },
  { value: "ITEM_NOT_RECEIVED", label: "Not received" },
  { value: "ITEM_DAMAGED", label: "Damaged" },
  { value: "WRONG_ITEM", label: "Wrong item" },
  { value: "OTHER", label: "Other" },
] as const;

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [shipOpen, setShipOpen] = useState(false);
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState<
    (typeof DISPUTE_REASONS)[number]["value"]
  >("ITEM_NOT_AS_DESCRIBED");
  const [disputeNote, setDisputeNote] = useState("");

  const {
    data: order,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["order", id],
    queryFn: () => apiFetch<OrderDetail>(`/orders/${id}`),
  });

  const { data: wallet, isLoading: walletLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => apiFetch<{ onboardingComplete: boolean }>("/wallet"),
    enabled: Boolean(user?.id),
  });

  const ship = useMutation({
    mutationFn: () =>
      apiFetch(`/orders/${id}/ship`, {
        method: "PATCH",
        body: JSON.stringify({ courierName, trackingNumber }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      setShipOpen(false);
      toast("Marked as shipped", "success");
    },
    onError: (e) => {
      if (
        e instanceof ApiError &&
        e.errorCode === "WALLET_ONBOARDING_INCOMPLETE"
      ) {
        toast("Complete payout setup before shipping", "error", e);
        return;
      }
      toast("Could not ship", "error", e);
    },
  });

  const confirm = useMutation({
    mutationFn: () =>
      apiFetch(`/orders/${id}/confirm-receipt`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order", id] });
      setConfirmOpen(false);
      toast("Receipt confirmed", "success");
    },
    onError: (e) => toast("Could not confirm", "error", e),
  });

  const dispute = useMutation({
    mutationFn: () =>
      apiFetch(`/orders/${id}/dispute`, {
        method: "POST",
        body: JSON.stringify({
          reason: disputeReason,
          note: disputeNote || undefined,
        }),
      }),
    onSuccess: () => {
      setDisputeOpen(false);
      void queryClient.invalidateQueries({ queryKey: ["order", id] });
      toast("Dispute opened — we'll review this order", "success");
    },
    onError: (e) => toast("Could not open dispute", "error", e),
  });

  const messageOther = useMutation({
    mutationFn: async () => {
      if (!order) throw new Error("No order");
      const listingId = order.items[0]?.listing.id;
      if (!listingId) throw new Error("No listing");
      const isBuyer = user?.id === order.buyerId;
      const sellerId = order.items[0]?.sellerId;
      if (isBuyer) {
        return apiFetch<{ id: string }>("/conversations", {
          method: "POST",
          body: JSON.stringify({ listingId, sellerId }),
        });
      }
      return apiFetch<{ id: string }>("/conversations", {
        method: "POST",
        body: JSON.stringify({
          listingId,
          buyerId: order.buyerId,
        }),
      });
    },
    onSuccess: (conv) => {
      toast("Opening chat…", "default");
      router.push(`/messages/${conv.id}`);
    },
    onError: (e) => toast("Could not open chat", "error", e),
  });

  const shipHint = useMemo(() => {
    if (!order?.shipByAt || order.status !== "PAID_HELD") return null;
    const by = new Date(order.shipByAt);
    const now = Date.now();
    const msLeft = by.getTime() - now;
    const daysLeft = Math.ceil(msLeft / (24 * 60 * 60 * 1000));
    if (msLeft < 0) {
      return {
        overdue: true,
        label: `Shipping overdue since ${formatDate(by.toISOString())}`,
      };
    }
    return {
      overdue: false,
      label:
        daysLeft <= 1
          ? `Ship by today (${formatDate(by.toISOString())})`
          : `Ship within ${daysLeft} days · by ${formatDate(by.toISOString())}`,
    };
  }, [order]);

  if (isLoading) {
    return (
      <PageLoader />
    );
  }

  if (error || !order) {
    return <p className="text-sm text-muted">Order not found.</p>;
  }

  const isBuyer = Boolean(user?.id && order.buyerId === user.id);
  const sellerIds = new Set(
    order.items?.map((i) => i.sellerId).filter(Boolean) as string[],
  );
  const isSeller = Boolean(user?.id && sellerIds.has(user.id));
  const canReview =
    isBuyer && (order.status === "DELIVERED" || order.status === "RELEASED");
  const canDispute =
    (isBuyer || isSeller) &&
    ["PAID_HELD", "SHIPPED", "DELIVERED"].includes(order.status);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 pt-2 md:pt-4">
      <PageHeader
        title={`Order #${order.id.slice(0, 8).toUpperCase()}`}
        subtitle={
          order.statusHistory?.[0]
            ? `Placed ${formatDate(order.statusHistory[0].createdAt)}`
            : undefined
        }
        crumbs={[
          { label: "Account", href: "/profile" },
          {
            label: "Orders",
            href: isSeller ? "/orders?role=seller" : "/orders",
          },
          { label: `#${order.id.slice(0, 8).toUpperCase()}` },
        ]}
        action={<OrderStatusChip status={order.status} />}
      />

      <OrderStatusTimeline status={order.status} />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-4">
          {isSeller && shipHint ? (
            <div
              className={cn(
                "rounded-card border p-4 text-sm",
                shipHint.overdue
                  ? "border-text bg-tint"
                  : "border-card-border bg-tint",
              )}
            >
              <p className="font-bold text-primary">{shipHint.label}</p>
              <p className="mt-1 text-text">
                Buyers expect prompt shipping. You&apos;ll get reminder
                notifications as the window closes.
              </p>
            </div>
          ) : null}

          {order.status === "PAID_HELD" && isSeller ? (
            <div className="flex flex-col gap-4 rounded-[24px] border border-card-border bg-surface p-6">
              <h2 className="text-lg font-semibold tracking-tight">Ship this order</h2>
              {walletLoading ? (
                <div className="flex justify-center py-4">
                  <Spinner />
                </div>
              ) : wallet && !wallet.onboardingComplete ? (
                <div className="rounded-card bg-tint p-4 text-sm">
                  <p className="font-bold text-primary">
                    Payout setup required
                  </p>
                  <p className="mt-1 text-text">
                    Complete wallet onboarding before you can mark this as
                    shipped.
                  </p>
                  <Link href="/profile/wallet" className="mt-3 inline-block">
                    <Button size="sm">Go to wallet</Button>
                  </Link>
                </div>
              ) : (
                <>
                  <div>
                    <p className="mb-2 text-sm font-semibold">Courier</p>
                    <div className="flex flex-wrap gap-2">
                      {COURIERS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCourierName(c === "Other" ? "" : c)}
                          className={cn(
                            "min-h-[44px] rounded-pill border px-4 text-xs font-bold",
                            courierName === c ||
                              (c === "Other" &&
                                !COURIERS.slice(0, -1).includes(courierName) &&
                                courierName)
                              ? "border-primary bg-primary text-surface"
                              : "border-card-border bg-surface text-muted",
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input
                    label="Courier name"
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                  />
                  <Input
                    label="Tracking number"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                  />
                  <Button
                    disabled={ship.isPending || !courierName || !trackingNumber}
                    onClick={() => setShipOpen(true)}
                  >
                    Mark shipped
                  </Button>
                </>
              )}
            </div>
          ) : null}

          {order.status === "SHIPPED" && isBuyer ? (
            <div className="flex flex-col gap-4 rounded-[24px] border-[1.5px] border-primary bg-tint p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-base font-bold">Has your item arrived?</p>
                <p className="mt-1 text-sm text-muted">
                  Confirm once you&apos;ve checked it. This pays the seller.
                </p>
              </div>
              <Button
                className="shrink-0"
                disabled={confirm.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                Confirm receipt
              </Button>
            </div>
          ) : null}

          <section className="rounded-[24px] border border-card-border bg-surface p-6">
            <h2 className="text-lg font-semibold tracking-tight">
              {order.items?.length === 1 ? "Item" : "Items"}
            </h2>
            <ul className="mt-3 flex flex-col gap-4">
              {order.items?.map((item, i) => (
                <li key={i}>
                  <Link
                    href={`/listing/${item.listing.id}`}
                    className="group flex items-center gap-4"
                  >
                    <div className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-[14px] bg-[#ebe6dc]">
                      {item.listing.mainImageUrl ? (
                        <Image
                          src={item.listing.mainImageUrl}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[15px] font-semibold leading-snug group-hover:text-primary">
                        {item.listing.title}
                      </p>
                      <p className="mt-1.5 text-lg font-bold tracking-tight text-primary tabular-nums">
                        {formatAed(item.priceAed)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            {(isBuyer || isSeller) && order.items[0]?.listing.id ? (
              <Button
                variant="outline"
                className="mt-4 w-full"
                disabled={messageOther.isPending}
                onClick={() => messageOther.mutate()}
              >
                <MessageCircle className="h-4 w-4" />
                {isSeller ? "Message buyer" : "Message seller"}
              </Button>
            ) : null}
          </section>

          {order.statusHistory?.length ? (
            <section className="rounded-[24px] border border-card-border bg-surface p-6">
              <h2 className="text-lg font-semibold tracking-tight">Order history</h2>
              <ol className="ml-1.5 mt-4 space-y-4 border-l-2 border-accent-soft pl-5">
                {order.statusHistory.map((h, i) => (
                  <li key={i} className="relative text-xs text-muted">
                    <span className="absolute -left-[1.7rem] top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-surface" />
                    <span className="block text-sm font-semibold capitalize text-text">
                      {orderStatusLabel(h.status)}
                    </span>
                    {formatDateTime(h.createdAt)}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {canReview ? <LeaveReview orderId={order.id} /> : null}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--app-header-height,8rem)+1.5rem)]">
          <div className="rounded-[24px] border border-card-border bg-surface p-6">
            <h2 className="text-lg font-semibold tracking-tight">
              {isSeller ? "Sale summary" : "Payment summary"}
            </h2>
            <dl className="mt-3 flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Item price</dt>
                <dd className="tabular-nums">{formatAed(order.subtotalAed)}</dd>
              </div>
              {isSeller ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Platform commission</dt>
                  <dd className="tabular-nums">
                    − {formatAed(order.commissionAed)}
                  </dd>
                </div>
              ) : null}
              <div className="flex items-baseline justify-between gap-3 border-t border-card-border pt-3">
                <dt className="font-bold">
                  {isSeller ? "Your earnings" : "Total"}
                </dt>
                <dd className="text-2xl font-bold tracking-tight text-primary tabular-nums">
                  {formatAed(
                    isSeller
                      ? Number(order.subtotalAed) - Number(order.commissionAed)
                      : order.totalAed,
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {order.courierName || order.trackingNumber ? (
            <div className="rounded-[24px] border border-card-border bg-surface p-6 text-sm">
              <p className="flex items-center gap-2 text-base font-semibold">
                <Truck className="h-5 w-5 text-primary" />
                Shipping
              </p>
              {order.courierName ? (
                <p className="mt-2 text-muted">{order.courierName}</p>
              ) : null}
              {order.trackingNumber ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-[14px] bg-bg px-4 py-3">
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                      Tracking number
                    </span>
                    <span className="block break-all font-mono text-[15px] font-semibold text-primary">
                      {order.trackingNumber}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-label="Copy tracking number"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary transition-colors hover:bg-accent-soft"
                    onClick={async () => {
                      if (await copyText(order.trackingNumber ?? "")) {
                        toast("Tracking number copied", "success");
                      }
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {order.address ? (
            <div className="rounded-[24px] border border-card-border bg-surface p-6 text-sm">
              <p className="flex items-center gap-2 text-base font-semibold">
                <MapPin className="h-5 w-5 text-primary" />
                Delivery address
              </p>
              {order.address.name ? (
                <p className="mt-2 font-semibold">{order.address.name}</p>
              ) : null}
              <p className="mt-1 text-muted">
                {[
                  order.address.line1,
                  order.address.city,
                  order.address.emirate,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {order.address.phone ? (
                <p className="mt-1 text-muted">{order.address.phone}</p>
              ) : null}
            </div>
          ) : null}

          {isBuyer ? (
            <div className="flex gap-3 rounded-[20px] bg-tint p-5 text-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-bold text-primary">Buyer protection</p>
                <p className="mt-1 text-xs leading-relaxed text-text">
                  Your payment is held until you confirm receipt. If you stay
                  silent after shipping, delivery auto-confirms after 7 days.
                </p>
              </div>
            </div>
          ) : null}

          {canDispute ? (
            <button
              type="button"
              onClick={() => setDisputeOpen(true)}
              className="min-h-[44px] text-sm font-semibold text-muted underline underline-offset-2 hover:text-primary"
            >
              Open a dispute
            </button>
          ) : null}
        </aside>
      </div>

      <ConfirmDialog
        open={shipOpen}
        onClose={() => setShipOpen(false)}
        onConfirm={() => ship.mutate()}
        title="Mark as shipped?"
        description={`${courierName} · ${trackingNumber}. The buyer will be notified.`}
        confirmLabel="Ship order"
        busy={ship.isPending}
      />

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => confirm.mutate()}
        title="Confirm receipt?"
        description="This releases payment to the seller. Only confirm once you’ve received the item."
        confirmLabel="Confirm receipt"
        busy={confirm.isPending}
      />

      <Sheet
        open={disputeOpen}
        onClose={() => setDisputeOpen(false)}
        title="Open a dispute"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">
            Pausing payout while we review. Prefer messaging the other party
            first when you can.
          </p>
          <div className="flex flex-col gap-2">
            {DISPUTE_REASONS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setDisputeReason(r.value)}
                className={cn(
                  "rounded-card border px-3 py-2.5 text-left text-sm",
                  disputeReason === r.value
                    ? "border-primary bg-accent-soft text-primary"
                    : "border-card-border bg-surface",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Input
            label="Note (optional)"
            value={disputeNote}
            onChange={(e) => setDisputeNote(e.target.value)}
          />
          <Button disabled={dispute.isPending} onClick={() => dispute.mutate()}>
            {dispute.isPending ? <Spinner className="h-4 w-4" /> : null}
            Submit dispute
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
