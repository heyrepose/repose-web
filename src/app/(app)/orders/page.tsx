"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronRight, Package } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import {
  OrderStatusChip,
  formatDate,
  orderStatusLabel,
} from "@/components/orders/order-status";
import { usePagedList } from "@/lib/paged";
import { LoadMore } from "@/components/ui/load-more";
import { formatAed, cn } from "@/lib/utils";
import { getChatSocket } from "@/lib/socket";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useQueryClient } from "@tanstack/react-query";

type OrderSummary = {
  id: string;
  status: string;
  totalAed: string;
  mainImageUrl?: string | null;
  title?: string;
  createdAt?: string;
  items?: Array<{
    listing: { title: string; mainImageUrl?: string | null };
  }>;
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "PAID_HELD", label: "To ship" },
  { value: "PENDING_PAYMENT", label: "Pending" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "RELEASED", label: "Complete" },
] as const;

function nextStep(status: string, role: "buyer" | "seller"): string {
  if (role === "buyer") {
    switch (status) {
      case "PENDING_PAYMENT":
        return "Complete payment";
      case "PAID_HELD":
        return "Waiting for seller to ship";
      case "SHIPPED":
        return "Confirm when it arrives";
      case "DELIVERED":
        return "Leave a review";
      case "RELEASED":
        return "Order complete";
      default:
        return orderStatusLabel(status);
    }
  }
  switch (status) {
    case "PAID_HELD":
      return "Ship this order";
    case "SHIPPED":
      return "Waiting for buyer confirmation";
    case "DELIVERED":
    case "RELEASED":
      return "Sale complete";
    default:
      return orderStatusLabel(status);
  }
}

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      }
    >
      <OrdersInner />
    </Suspense>
  );
}

function OrdersInner() {
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role") === "seller" ? "seller" : "buyer";
  const [role, setRole] = useState<"buyer" | "seller">(initialRole);
  const [status, setStatus] = useState(
    searchParams.get("status") ?? (initialRole === "seller" ? "PAID_HELD" : ""),
  );
  const queryClient = useQueryClient();

  useEffect(() => {
    if (searchParams.get("role") === "seller") setRole("seller");
  }, [searchParams]);

  const list = usePagedList<OrderSummary>(
    ["orders", role, status],
    `/orders?role=${role}&limit=20${status ? `&status=${status}` : ""}`,
  );
  const { items: data, isLoading, error } = list;

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return;
    const handler = () => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
    };
    socket.on("order:status_changed", handler);
    return () => {
      socket.off("order:status_changed", handler);
    };
  }, [queryClient]);

  function switchRole(next: "buyer" | "seller") {
    setRole(next);
    setStatus(next === "seller" ? "PAID_HELD" : "");
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <PageHeader
        title="Orders"
        subtitle="Track what you've bought and manage what you've sold."
        crumbs={[{ label: "Account", href: "/profile" }, { label: "Orders" }]}
      />

      <Segmented
        label="Buying or selling"
        value={role}
        onChange={switchRole}
        options={[
          { value: "buyer", label: "Buying" },
          { value: "seller", label: "Selling" },
        ]}
        className="sm:max-w-xs"
      />

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value || "all"}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => setStatus(f.value)}
            className={cn(
              "min-h-[44px] shrink-0 rounded-pill border px-4 text-xs font-bold transition-colors",
              status === f.value
                ? "border-primary bg-accent-soft text-primary"
                : "border-card-border bg-surface text-muted hover:text-primary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : error ? (
        <p className="text-sm text-muted">Could not load orders.</p>
      ) : !data.length ? (
        <EmptyState
          className="rounded-card border border-card-border bg-surface"
          title="No orders yet"
          description={
            role === "buyer"
              ? "When you buy something, it will show up here."
              : "Sales will appear here once buyers check out."
          }
          icon={<Package className="h-6 w-6" />}
          action={
            role === "buyer" ? (
              <Link href="/search">
                <Button>Browse</Button>
              </Link>
            ) : (
              <Link href="/sell">
                <Button>Sell an item</Button>
              </Link>
            )
          }
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((o) => {
            const thumb =
              o.mainImageUrl ?? o.items?.[0]?.listing.mainImageUrl ?? null;
            const title =
              o.title ??
              o.items?.[0]?.listing.title ??
              `Order ${o.id.slice(0, 8)}`;
            return (
              <li key={o.id}>
                <Link
                  href={`/orders/${o.id}`}
                  className="group flex items-center gap-4 rounded-card border border-card-border bg-surface p-4 shadow-card transition-colors hover:border-primary"
                >
                  <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-card bg-accent-soft">
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <OrderStatusChip status={o.status} />
                      <span className="text-xs text-muted">
                        #{o.id.slice(0, 8).toUpperCase()}
                        {o.createdAt ? ` · ${formatDate(o.createdAt)}` : ""}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-1 text-sm font-bold">
                      {title}
                    </p>
                    <p className="mt-0.5 text-xs text-primary">
                      {nextStep(o.status, role)}
                    </p>
                    <p className="mt-1 text-base font-bold tabular-nums">
                      {formatAed(o.totalAed)}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <LoadMore list={list} />
    </div>
  );
}
