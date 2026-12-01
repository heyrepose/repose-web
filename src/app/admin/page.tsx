"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, PageHeader } from "@/components/admin/ui";
import { orderStatusLabel } from "@/components/orders/order-status";
import { LoadError, PageLoader } from "@/components/ui/loading";
import { shortDate, useAdmin } from "@/lib/admin";
import { apiFetch } from "@/lib/api-client";
import { cn, formatAed } from "@/lib/utils";

type Dashboard = {
  /** Money figures are null for roles without access to them. */
  gmvAed: string | null;
  salesByDay: Array<{ date: string; salesAed: string }> | null;
  ordersByStatus: Record<string, number>;
  userCount: number;
  activeListings: number;
  ordersToday: number;
  ordersThisWeek: number;
  pendingModerationCount: number;
  openDisputeCount: number;
};

function SalesChart({ days }: { days: NonNullable<Dashboard["salesByDay"]> }) {
  const max = Math.max(...days.map((d) => Number(d.salesAed)), 1);
  const total = days.reduce((sum, d) => sum + Number(d.salesAed), 0);
  return (
    <>
      <p className="text-2xl font-bold tabular-nums text-primary">
        {formatAed(total)}
      </p>
      <ul className="mt-4 flex h-40 items-end gap-1.5">
        {days.map((d) => (
          <li
            key={d.date}
            title={`${shortDate(d.date)}: ${formatAed(d.salesAed)}`}
            className="flex h-full flex-1 items-end"
          >
            <span
              className="block w-full rounded-t-[4px] bg-primary"
              style={{
                height: `${Math.max((Number(d.salesAed) / max) * 100, 1)}%`,
                opacity: Number(d.salesAed) ? 1 : 0.2,
              }}
            />
            <span className="sr-only">
              {shortDate(d.date)}: {formatAed(d.salesAed)}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 flex justify-between text-xs text-muted">
        <span>{shortDate(days[0].date)}</span>
        <span>Today</span>
      </p>
    </>
  );
}

export default function AdminDashboardPage() {
  const { can, fullName } = useAdmin();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: () => apiFetch<Dashboard>("/admin/dashboard"),
  });

  if (isLoading) return <PageLoader />;
  if (error || !data) {
    return (
      <LoadError
        message="Could not load the dashboard."
        onRetry={() => void refetch()}
      />
    );
  }

  const figures = [
    data.gmvAed !== null
      ? {
          label: "Paid sales, all time",
          value: formatAed(data.gmvAed),
          href: "/admin/finance",
          show: can("finance:view"),
        }
      : null,
    {
      label: "Orders today",
      value: data.ordersToday,
      href: "/admin/orders",
      show: can("orders:view"),
    },
    {
      label: "Orders in 7 days",
      value: data.ordersThisWeek,
      href: "/admin/orders",
      show: can("orders:view"),
    },
    {
      label: "Active customers",
      value: data.userCount,
      href: "/admin/customers",
      show: can("customers:view"),
    },
    {
      label: "Active listings",
      value: data.activeListings,
      href: "/admin/listings",
      show: can("listings:view"),
    },
  ].flatMap((f) => (f ? [f] : []));

  const todo = [
    {
      label: "Disputes waiting for a decision",
      count: data.openDisputeCount,
      href: "/admin/orders?status=DISPUTED",
      show: can("orders:view"),
    },
    {
      label: "Reported listings to review",
      count: data.pendingModerationCount,
      href: "/admin/reports",
      show: can("listings:moderate"),
    },
    {
      label: "Paid orders not yet shipped",
      count: data.ordersByStatus.PAID_HELD ?? 0,
      href: "/admin/orders?status=PAID_HELD",
      show: can("orders:view"),
    },
  ].filter((item) => item.show);

  const statuses = Object.entries(data.ordersByStatus).sort(
    (a, b) => b[1] - a[1],
  );
  const most = Math.max(...statuses.map(([, n]) => n), 1);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Dashboard"
        description={`Signed in as ${fullName}.`}
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {figures.map((figure) => {
          const body = (
            <>
              <p className="text-xs font-semibold text-muted">{figure.label}</p>
              <p className="mt-2 break-words text-2xl font-bold tabular-nums text-primary">
                {figure.value}
              </p>
            </>
          );
          const style =
            "rounded-card border border-card-border bg-surface p-4 shadow-card";
          return figure.show ? (
            <Link
              key={figure.label}
              href={figure.href}
              className={cn(style, "hover:border-primary")}
            >
              {body}
            </Link>
          ) : (
            <div key={figure.label} className={style}>
              {body}
            </div>
          );
        })}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {todo.length ? (
          <Card title="Needs attention">
            <ul>
              {todo.map((item) => (
                <li
                  key={item.label}
                  className="border-b border-card-border last:border-0"
                >
                  <Link
                    href={item.href}
                    className="flex min-h-[52px] items-center gap-3 text-sm hover:bg-tint"
                  >
                    <span
                      className={cn(
                        "flex h-7 min-w-[28px] items-center justify-center rounded-full px-2 text-xs font-bold",
                        item.count
                          ? "bg-primary text-surface"
                          : "bg-accent-soft text-primary",
                      )}
                    >
                      {item.count}
                    </span>
                    <span className="flex-1">{item.label}</span>
                    <ChevronRight className="h-4 w-4 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        <Card title="Orders by status">
          {statuses.length ? (
            <ul className="flex flex-col gap-3">
              {statuses.map(([status, count]) => (
                <li key={status} className="text-sm">
                  <span className="flex justify-between gap-3">
                    <span>{orderStatusLabel(status)}</span>
                    <span className="font-bold tabular-nums">{count}</span>
                  </span>
                  <span className="mt-1 block h-2 rounded-full bg-accent-soft">
                    <span
                      className="block h-2 rounded-full bg-primary"
                      style={{ width: `${(count / most) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No orders yet.</p>
          )}
        </Card>

        {data.salesByDay ? (
          <Card title="Sales in the last 14 days" className="lg:col-span-2">
            <SalesChart days={data.salesByDay} />
          </Card>
        ) : null}
      </div>
    </div>
  );
}
