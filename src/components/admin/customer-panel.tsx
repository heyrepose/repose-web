"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Facts, SidePanel, StatusBadge, Tabs } from "@/components/admin/ui";
import { Avatar } from "@/components/chat/avatar";
import { orderStatusLabel } from "@/components/orders/order-status";
import { Button } from "@/components/ui/button";
import { LoadError, PageLoader } from "@/components/ui/loading";
import { dateTime, shortDate, useAdmin } from "@/lib/admin";
import { apiFetch } from "@/lib/api-client";
import { formatAed } from "@/lib/utils";

export type CustomerStatus = "ACTIVE" | "SUSPENDED" | "BANNED";

type OrderRow = {
  id: string;
  status: string;
  totalAed: string;
  createdAt: string;
};

type Customer = {
  id: string;
  fullName: string;
  username: string | null;
  avatarUrl: string | null;
  bio: string | null;
  email: string | null;
  phone: string | null;
  status: CustomerStatus;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  ratingAvg: number;
  ratingCount: number;
  listingCount: number;
  orderCount: number;
  createdAt: string;
  lastActiveAt: string | null;
  wallet: {
    balanceAed: string;
    pendingAed: string;
    onboardingComplete: boolean;
  } | null;
  listings: Array<{
    id: string;
    title: string | null;
    status: string;
    priceAed: string | null;
  }>;
  ordersBought: OrderRow[];
  ordersSold: OrderRow[];
};

type Tab = "profile" | "bought" | "sold" | "listings";

function Orders({ rows, empty }: { rows: OrderRow[]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted">{empty}</p>;
  return (
    <ul>
      {rows.map((o) => (
        <li key={o.id} className="border-b border-card-border last:border-0">
          <Link
            href={`/admin/orders/${o.id}`}
            className="flex min-h-[52px] items-center justify-between gap-3 text-sm hover:bg-tint"
          >
            <span>
              <span className="block font-bold">
                #{o.id.slice(0, 8).toUpperCase()}
              </span>
              <span className="text-xs text-muted">
                {shortDate(o.createdAt)}
              </span>
            </span>
            <StatusBadge status={o.status} label={orderStatusLabel(o.status)} />
            <span className="tabular-nums">{formatAed(o.totalAed)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CustomerPanel({
  customerId,
  onClose,
  onChangeStatus,
}: {
  customerId: string | null;
  onClose: () => void;
  onChangeStatus: (
    customer: { id: string; fullName: string },
    next: CustomerStatus,
  ) => void;
}) {
  const { can } = useAdmin();
  const [tab, setTab] = useState<Tab>("profile");
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-customer", customerId],
    queryFn: () => apiFetch<Customer>(`/admin/users/${customerId}`),
    enabled: Boolean(customerId),
  });

  const tabs: Array<{ value: Tab; label: string }> = [
    { value: "profile", label: "Profile" },
    ...(can("orders:view")
      ? [
          { value: "bought" as const, label: "Bought" },
          { value: "sold" as const, label: "Sold" },
        ]
      : []),
    ...(can("listings:view")
      ? [{ value: "listings" as const, label: "Listings" }]
      : []),
  ];

  const mayChange =
    data &&
    can("customers:suspend") &&
    (data.status !== "BANNED" || can("customers:ban"));

  return (
    <SidePanel
      open={Boolean(customerId)}
      onClose={onClose}
      title="Customer"
      footer={
        mayChange ? (
          <div className="flex gap-3">
            {data.status === "ACTIVE" ? (
              <>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => onChangeStatus(data, "SUSPENDED")}
                >
                  Suspend
                </Button>
                {can("customers:ban") ? (
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onChangeStatus(data, "BANNED")}
                  >
                    Ban
                  </Button>
                ) : null}
              </>
            ) : (
              <Button
                className="flex-1"
                onClick={() => onChangeStatus(data, "ACTIVE")}
              >
                Reactivate
              </Button>
            )}
          </div>
        ) : undefined
      }
    >
      {isLoading ? (
        <PageLoader />
      ) : error || !data ? (
        <LoadError
          message="Could not load this customer."
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-card border border-card-border bg-surface p-3">
            <Avatar name={data.fullName} url={data.avatarUrl} size={56} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold">{data.fullName}</p>
              <p className="truncate text-sm text-muted">
                {data.username ? `@${data.username}` : "No username"}
              </p>
            </div>
            <StatusBadge status={data.status} />
          </div>

          <Tabs tabs={tabs} value={tab} onChange={setTab} />

          <div className="rounded-card border border-card-border bg-surface px-3 py-1">
            {tab === "profile" ? (
              <Facts
                rows={[
                  [
                    "Email",
                    data.email
                      ? `${data.email}${data.isEmailVerified ? " (verified)" : ""}`
                      : null,
                  ],
                  [
                    "Phone",
                    data.phone
                      ? `${data.phone}${data.isPhoneVerified ? " (verified)" : ""}`
                      : null,
                  ],
                  ["Joined", shortDate(data.createdAt)],
                  [
                    "Last active",
                    data.lastActiveAt ? dateTime(data.lastActiveAt) : null,
                  ],
                  ["Orders placed", data.orderCount],
                  ["Listings", data.listingCount],
                  [
                    "Seller rating",
                    data.ratingCount
                      ? `${data.ratingAvg.toFixed(1)} from ${data.ratingCount}`
                      : "No reviews",
                  ],
                  [
                    "Wallet available",
                    data.wallet ? formatAed(data.wallet.balanceAed) : null,
                  ],
                  [
                    "Wallet pending",
                    data.wallet ? formatAed(data.wallet.pendingAed) : null,
                  ],
                  [
                    "Payouts set up",
                    data.wallet
                      ? data.wallet.onboardingComplete
                        ? "Yes"
                        : "No"
                      : null,
                  ],
                  ["Bio", data.bio],
                ]}
              />
            ) : tab === "bought" ? (
              <div className="py-2">
                <Orders rows={data.ordersBought} empty="Nothing bought yet." />
              </div>
            ) : tab === "sold" ? (
              <div className="py-2">
                <Orders rows={data.ordersSold} empty="Nothing sold yet." />
              </div>
            ) : data.listings.length ? (
              <ul>
                {data.listings.map((l) => (
                  <li
                    key={l.id}
                    className="flex min-h-[52px] items-center justify-between gap-3 border-b border-card-border text-sm last:border-0"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {l.title ?? "Untitled draft"}
                    </span>
                    <StatusBadge status={l.status} />
                    <span className="tabular-nums">
                      {l.priceAed ? formatAed(l.priceAed) : "—"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-2 text-sm text-muted">No listings.</p>
            )}
          </div>
          {tab !== "profile" ? (
            <p className="text-xs text-muted">The newest 10 are shown.</p>
          ) : null}
        </div>
      )}
    </SidePanel>
  );
}
