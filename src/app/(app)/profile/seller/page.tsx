"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import Link from "next/link";
import {
  BarChart3,
  Eye,
  FileText,
  Package,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { formatAed, cn } from "@/lib/utils";
import { PageLoader } from "@/components/ui/loading";
import { PanelHeader } from "@/components/profile/panel-header";

type Dashboard = {
  overview: {
    activeCount: number;
    draftCount: number;
    soldCount: number;
    totalViews: number;
    balanceAed: string;
    pendingAed: string;
    salesAedThisMonth: string;
    onboardingComplete: boolean;
  };
  salesOverTime: Array<{ date: string; amountAed: string; orderCount: number }>;
  topListings: Array<{
    id: string;
    title: string | null;
    mainImageUrl: string | null;
    viewCount: number;
    status: string;
    priceAed: string | null;
  }>;
  recentSales: Array<{
    orderId: string;
    listingTitle: string | null;
    amountAed: string;
    status: string;
    createdAt: string;
  }>;
};

export default function SellerDashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["seller", "dashboard"],
    queryFn: () => apiFetch<Dashboard>("/seller/dashboard"),
  });

  if (isLoading) {
    return (
      <PageLoader />
    );
  }

  if (error || !data) {
    return <p className="text-sm text-muted">Could not load seller dashboard.</p>;
  }

  const { overview, salesOverTime, topListings, recentSales } = data;
  const maxSale = Math.max(
    1,
    ...salesOverTime.map((d) => Number(d.amountAed) || 0),
  );

  const stats = [
    { label: "Active", value: String(overview.activeCount), icon: Package },
    { label: "Drafts", value: String(overview.draftCount), icon: FileText },
    { label: "Sold", value: String(overview.soldCount), icon: ShoppingBag },
    { label: "Views", value: String(overview.totalViews), icon: Eye },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PanelHeader
        eyebrow="Selling"
        title="Seller dashboard"
        subtitle="Listings, sales and wallet at a glance."
        action={
          <Link
            href="/sell"
            className="inline-flex h-10 items-center gap-2 rounded-pill bg-primary px-5 text-[13px] font-semibold text-surface transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            List new item
          </Link>
        }
      />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((card) => (
          <div
            key={card.label}
            className="flex flex-col gap-3 rounded-[18px] bg-bg px-4 py-5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-primary">
              <card.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </span>
            <div>
              <dd className="text-3xl font-semibold tracking-tight text-primary">
                {card.value}
              </dd>
              <dt className="mt-0.5 text-xs text-muted sm:text-sm">
                {card.label}
              </dt>
            </div>
          </div>
        ))}
      </dl>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/profile?tab=wallet"
          className="group relative overflow-hidden rounded-[22px] bg-primary px-6 py-6 text-surface"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-white/[0.06]"
          />
          <p className="relative text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-soft">
            Available
          </p>
          <p className="relative mt-2 text-3xl font-semibold tracking-tight tabular-nums">
            {formatAed(overview.balanceAed)}
          </p>
          <p className="relative mt-2 inline-flex rounded-pill bg-white/10 px-3 py-1 text-xs font-medium text-accent-soft">
            Pending · {formatAed(overview.pendingAed)}
          </p>
        </Link>
        <div className="rounded-[22px] bg-bg px-6 py-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
            Sales this month (net)
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-primary tabular-nums">
            {formatAed(overview.salesAedThisMonth)}
          </p>
          {!overview.onboardingComplete ? (
            <Link
              href="/profile?tab=wallet"
              className="mt-3 inline-block text-xs font-semibold text-primary underline underline-offset-4"
            >
              Complete payout setup
            </Link>
          ) : null}
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
            <BarChart3 className="h-4 w-4" />
            Sales · last 30 days
          </h2>
        </div>
        <div className="flex h-40 items-end gap-[3px] rounded-[18px] bg-bg p-4">
          {salesOverTime.map((d) => {
            const h = (Number(d.amountAed) / maxSale) * 100;
            const empty = Number(d.amountAed) === 0;
            return (
              <div
                key={d.date}
                title={`${d.date}: ${formatAed(d.amountAed)}`}
                className={cn(
                  "min-w-0 flex-1 rounded-t-[3px] transition-colors",
                  empty ? "bg-[#264a2e1f]" : "bg-primary hover:bg-[#3a6a44]",
                )}
                style={{ height: `${Math.max(h, empty ? 2 : 5)}%` }}
              />
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          Top listings
        </h2>
        {topListings.length === 0 ? (
          <p className="py-4 text-sm text-muted">No listings yet.</p>
        ) : (
          <ul className="divide-y divide-card-border">
            {topListings.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/listing/${l.id}`}
                  className="group flex items-center gap-4 py-3"
                >
                  <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[8px] bg-[#ebe6dc]">
                    {l.mainImageUrl ? (
                      <Image
                        src={l.mainImageUrl}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="44px"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold group-hover:text-primary">
                      {l.title || "Untitled"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {l.viewCount} views · {l.status.replaceAll("_", " ").toLowerCase()}
                    </p>
                  </div>
                  {l.priceAed ? (
                    <span className="text-sm font-semibold tabular-nums">
                      {formatAed(l.priceAed)}
                    </span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          Recent sales
        </h2>
        {recentSales.length === 0 ? (
          <p className="py-4 text-sm text-muted">No sales yet.</p>
        ) : (
          <ul className="divide-y divide-card-border">
            {recentSales.map((s) => (
              <li key={`${s.orderId}-${s.createdAt}`}>
                <Link
                  href={`/orders/${s.orderId}`}
                  className="group flex items-center justify-between gap-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold group-hover:text-primary">
                      {s.listingTitle || "Sale"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {s.status.replaceAll("_", " ").toLowerCase()} ·{" "}
                      {new Date(s.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatAed(s.amountAed)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
