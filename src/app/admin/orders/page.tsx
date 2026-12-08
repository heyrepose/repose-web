"use client";

import Image from "@/components/ui/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  DataTable,
  FIELD,
  PageHeader,
  SearchField,
  StatTiles,
  StatusBadge,
} from "@/components/admin/ui";
import { orderStatusLabel } from "@/components/orders/order-status";
import { PageLoader } from "@/components/ui/loading";
import { shortDate } from "@/lib/admin";
import { useAdminList } from "@/lib/use-admin-list";
import { formatAed } from "@/lib/utils";

type Order = {
  id: string;
  status: string;
  totalAed: string;
  title: string | null;
  mainImageUrl: string | null;
  buyer: string | null;
  seller: string | null;
  createdAt: string;
};

const STATUSES = [
  "DISPUTED",
  "PAID_HELD",
  "SHIPPED",
  "DELIVERED",
  "RELEASED",
  "REFUNDED",
  "PENDING_PAYMENT",
  "CANCELLED",
];
const TILES = ["DISPUTED", "PAID_HELD", "SHIPPED", "RELEASED", "REFUNDED"];

function Orders() {
  const router = useRouter();
  const requested = useSearchParams().get("status") ?? "";
  const [status, setStatus] = useState(
    STATUSES.includes(requested) ? requested : "",
  );
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  // Remounts the search box when the filters are cleared.
  const [resets, setResets] = useState(0);

  const list = useAdminList<Order>("admin-orders", "/admin/orders", {
    q,
    status,
    from,
    to,
  });
  const filtered = Boolean(q || status || from || to);
  const open = (order: Order) => router.push(`/admin/orders/${order.id}`);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Orders"
        description="Every purchase, its payment and delivery."
      />
      <StatTiles
        active={status}
        onSelect={setStatus}
        tiles={[
          { value: "", label: "All orders", count: list.counts?.ALL },
          ...TILES.map((value) => ({
            value,
            label: orderStatusLabel(value),
            count: list.counts ? (list.counts[value] ?? 0) : undefined,
          })),
        ]}
      />
      <DataTable
        title="Orders"
        list={list}
        rowKey={(o) => o.id}
        onRowClick={open}
        actions={(o) => [{ label: "View order", onSelect: () => open(o) }]}
        empty="No orders match."
        onReset={
          filtered
            ? () => {
                setQ("");
                setStatus("");
                setFrom("");
                setTo("");
                setResets((n) => n + 1);
              }
            : undefined
        }
        filters={
          <>
            <SearchField
              key={resets}
              placeholder="Order number, person or item"
              onSearch={setQ}
            />
            <select
              className={FIELD}
              aria-label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {orderStatusLabel(s)}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                className={FIELD}
                aria-label="Ordered from"
                title="Ordered from"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
              />
              <input
                type="date"
                className={FIELD}
                aria-label="Ordered up to"
                title="Ordered up to"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>
          </>
        }
        columns={[
          {
            header: "Order",
            cell: (o) => (
              <span className="whitespace-nowrap font-bold">
                #{o.id.slice(0, 8).toUpperCase()}
              </span>
            ),
          },
          {
            header: "Item",
            cell: (o) => (
              <span className="flex min-w-[200px] items-center gap-3">
                <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[6px] bg-accent-soft">
                  {o.mainImageUrl ? (
                    <Image
                      src={o.mainImageUrl}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  ) : null}
                </span>
                <span className="line-clamp-2">{o.title ?? "Item"}</span>
              </span>
            ),
          },
          { header: "Buyer", cell: (o) => o.buyer },
          { header: "Seller", cell: (o) => o.seller },
          {
            header: "Total",
            cell: (o) => (
              <span className="whitespace-nowrap tabular-nums">
                {formatAed(o.totalAed)}
              </span>
            ),
          },
          {
            header: "Status",
            cell: (o) => (
              <StatusBadge
                status={o.status}
                label={orderStatusLabel(o.status)}
              />
            ),
          },
          {
            header: "Date",
            cell: (o) => (
              <span className="whitespace-nowrap">
                {shortDate(o.createdAt)}
              </span>
            ),
          },
        ]}
      />
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Orders />
    </Suspense>
  );
}
