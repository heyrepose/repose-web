"use client";

import { OrderRowsSkeleton, PanelHeaderSkeleton } from "@/components/ui/page-skeletons";
import Image from "@/components/ui/image";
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
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadError } from "@/components/ui/loading";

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
        <div className="flex flex-col gap-6">
          <PanelHeaderSkeleton />
          <OrderRowsSkeleton />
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

  useEffect(() => {
    if (searchParams.get("role") === "seller") setRole("seller");
  }, [searchParams]);

  const list = usePagedList<OrderSummary>(
    ["orders", role, status],
    `/orders?role=${role}&limit=20${status ? `&status=${status}` : ""}`,
  );
  const { items: data, isLoading, error, refetch } = list;

  function switchRole(next: "buyer" | "seller") {
    setRole(next);
    setStatus(next === "seller" ? "PAID_HELD" : "");
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
      <PageHeader
        title="Orders"
        subtitle="Track what you've bought and manage what you've sold."
      />

      <Segmented
        label="Buying or selling"
        value={role}
        onChange={switchRole}
        options={[
          { value: "buyer", label: "Buying" },
          { value: "seller", label: "Selling" },
        ]}
        size="sm"
        className="sm:max-w-[260px]"
      />

      <div className="no-scrollbar -mt-1 flex gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value || "all"}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => setStatus(f.value)}
            className={cn(
              "min-h-[34px] shrink-0 rounded-pill border px-4 text-xs font-semibold transition-colors",
              status === f.value
                ? "border-primary bg-primary text-surface"
                : "border-card-border bg-surface text-text hover:border-primary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <OrderRowsSkeleton />
      ) : error ? (
        <LoadError
          message="Could not load orders."
          onRetry={refetch}
        />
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
        <ul className="stagger overflow-hidden rounded-[16px] border border-card-border">
          {data.map((o) => {
            const thumb =
              o.mainImageUrl ?? o.items?.[0]?.listing.mainImageUrl ?? null;
            const title =
              o.title ??
              o.items?.[0]?.listing.title ??
              `Order ${o.id.slice(0, 8)}`;
            return (
              <li
                key={o.id}
                className="border-b border-card-border last:border-b-0"
              >
                <Link
                  href={`/orders/${o.id}`}
                  className="group flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-bg sm:gap-4 sm:px-4"
                >
                  <div className="relative aspect-[4/5] w-12 shrink-0 overflow-hidden rounded-[8px] bg-[#ebe6dc] sm:w-14">
                    {thumb ? (
                      <Image
                        src={thumb}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold">
                      {title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                      <OrderStatusChip
                        status={o.status}
                        className="px-2 py-0.5 text-[10px]"
                      />
                      <span>
                        #{o.id.slice(0, 8).toUpperCase()}
                        {o.createdAt ? ` · ${formatDate(o.createdAt)}` : ""}
                      </span>
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs font-medium text-primary">
                      {nextStep(o.status, role)}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold tabular-nums sm:text-[15px]">
                    {formatAed(o.totalAed)}
                  </p>
                  <ChevronRight className="hidden h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary sm:block" />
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
