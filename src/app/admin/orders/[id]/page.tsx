"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ResolveDispute } from "@/components/admin/resolve-dispute";
import { Card, Facts } from "@/components/admin/ui";
import { OrderStatusChip } from "@/components/orders/order-status";
import { LoadError, PageLoader } from "@/components/ui/loading";
import { dateTime, readable, useAdmin } from "@/lib/admin";
import { apiFetch } from "@/lib/api-client";
import { formatAed } from "@/lib/utils";

type Person = {
  fullName: string;
  username: string | null;
  email: string | null;
  phone: string | null;
} | null;

type Resolution = "REFUND_BUYER" | "PAY_SELLER";

type Detail = {
  id: string;
  status: string;
  totalAed: string;
  commissionAed: string | null;
  createdAt: string;
  buyer: Person;
  seller: Person;
  items: Array<{
    listingId: string;
    title: string | null;
    mainImageUrl: string | null;
    priceAed: string;
  }>;
  delivery: {
    name: string | null;
    line1: string | null;
    line2: string | null;
    phone: string | null;
    city: string | null;
    emirate: string | null;
    courierName: string | null;
    trackingNumber: string | null;
    shippedAt: string | null;
    deliveredAt: string | null;
  };
  payment: {
    status: string;
    providerIntentId: string | null;
    capturedAt: string | null;
    refundedAt: string | null;
  } | null;
  sellerCreditedAed: string | null;
  dispute: {
    reason: string;
    open: boolean;
    resolution: Resolution | null;
    resolutionNote: string | null;
    resolvedAt: string | null;
    resolvedBy: string | null;
  } | null;
  history: Array<{
    status: string;
    note: string | null;
    actor: string | null;
    createdAt: string;
  }>;
};

const person = (p: Person): Array<[string, string | null | undefined]> => [
  ["Name", p?.fullName],
  ["Username", p?.username],
  ["Email", p?.email],
  ["Phone", p?.phone],
];

const when = (value: string | null | undefined) =>
  value ? dateTime(value) : null;

export default function AdminOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { can } = useAdmin();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-order", id],
    queryFn: () => apiFetch<Detail>(`/admin/orders/${id}`),
  });

  if (isLoading) return <PageLoader />;
  if (error || !data) {
    return (
      <LoadError
        message="Could not load this order."
        onRetry={() => void refetch()}
      />
    );
  }

  const { dispute, delivery, payment } = data;
  const address = [
    delivery.line1,
    delivery.line2,
    delivery.city,
    delivery.emirate,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col gap-4">
      <Link
        href="/admin/orders"
        className="inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All orders
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">
          Order #{data.id.slice(0, 8).toUpperCase()}
        </h1>
        <OrderStatusChip status={data.status} />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-4">
          {dispute ? (
            <Card title={dispute.open ? "Open dispute" : "Dispute"}>
              <Facts
                rows={[
                  ["Reason", readable(dispute.reason)],
                  [
                    "Decision",
                    dispute.resolvedAt && dispute.resolution
                      ? readable(dispute.resolution)
                      : null,
                  ],
                  ["Decided by", dispute.resolvedBy],
                  ["Decided", when(dispute.resolvedAt)],
                  ["Note", dispute.resolutionNote],
                ]}
              />
              {dispute.open && !can("disputes:resolve") ? (
                <p className="mt-3 text-sm text-muted">
                  Only an admin can decide this dispute.
                </p>
              ) : null}
            </Card>
          ) : null}

          {dispute?.open && can("disputes:resolve") ? (
            <ResolveDispute
              orderId={data.id}
              totalAed={data.totalAed}
              commissionAed={data.commissionAed}
              shipped={Boolean(delivery.shippedAt)}
              started={dispute.resolution}
            />
          ) : null}

          <Card title="Items">
            <ul className="flex flex-col gap-3">
              {data.items.map((item) => (
                <li key={item.listingId} className="flex items-center gap-3">
                  <span className="relative h-20 w-16 shrink-0 overflow-hidden rounded-card bg-accent-soft">
                    {item.mainImageUrl ? (
                      <Image
                        src={item.mainImageUrl}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    ) : null}
                  </span>
                  <span className="min-w-0 text-sm">
                    <Link
                      href={`/listing/${item.listingId}`}
                      className="font-semibold hover:underline"
                    >
                      {item.title ?? "Item"}
                    </Link>
                    <span className="block font-bold">
                      {formatAed(item.priceAed)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="History">
            <ol className="flex flex-col gap-3">
              {data.history.map((entry, i) => (
                <li key={i} className="border-l-2 border-primary pl-3 text-sm">
                  <p className="font-semibold">{readable(entry.status)}</p>
                  {entry.note ? (
                    <p className="break-words">{entry.note}</p>
                  ) : null}
                  <p className="text-xs text-muted">
                    {dateTime(entry.createdAt)} · {entry.actor ?? "Automatic"}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card title="Money">
            <Facts
              rows={[
                ["Total", formatAed(data.totalAed)],
                [
                  "Commission",
                  data.commissionAed ? formatAed(data.commissionAed) : null,
                ],
                [
                  "Credited to seller",
                  data.sellerCreditedAed
                    ? formatAed(data.sellerCreditedAed)
                    : null,
                ],
                ["Payment", payment ? readable(payment.status) : "None"],
                ["Paid", when(payment?.capturedAt)],
                ["Refunded", when(payment?.refundedAt)],
                ["Stripe payment", payment?.providerIntentId],
              ]}
            />
          </Card>
          <Card title="Buyer">
            <Facts rows={person(data.buyer)} />
          </Card>
          <Card title="Seller">
            <Facts rows={person(data.seller)} />
          </Card>
          <Card title="Delivery">
            <Facts
              rows={[
                ["To", delivery.name],
                ["Address", address],
                ["Phone", delivery.phone],
                ["Courier", delivery.courierName],
                ["Tracking", delivery.trackingNumber],
                ["Shipped", when(delivery.shippedAt)],
                ["Received", when(delivery.deliveredAt)],
              ]}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
