"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AdminFilters, AdminResults } from "@/components/admin/admin-list";
import { ModerateListing } from "@/components/admin/moderate-listing";
import { Button } from "@/components/ui/button";
import { usePagedList } from "@/lib/paged";
import { formatAed } from "@/lib/utils";

type Status = "ACTIVE" | "DRAFT" | "SOLD" | "REMOVED" | "FLAGGED";

type AdminListing = {
  id: string;
  title: string | null;
  status: Status;
  priceAed: string | null;
  mainImageUrl: string | null;
  seller: { id: string; username: string | null };
  removedByAdmin: boolean;
};

const STATUSES = [
  { value: "", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "FLAGGED", label: "Flagged" },
  { value: "REMOVED", label: "Removed" },
  { value: "SOLD", label: "Sold" },
] as const;

export default function AdminListingsPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUSES)[number]["value"]>("");

  const params = new URLSearchParams({ limit: "20" });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  const list = usePagedList<AdminListing>(
    ["admin-listings", q, status],
    `/admin/listings?${params.toString()}`,
  );

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Listings</h1>
      <AdminFilters
        placeholder="Title, brand or seller"
        statuses={STATUSES}
        status={status}
        onSearch={setQ}
        onStatus={setStatus}
      />
      <AdminResults list={list} emptyTitle="No listings found">
        {(item) => {
          const title = item.title || "Untitled draft";
          const visible =
            item.status === "ACTIVE" || item.status === "SOLD";
          return (
            <li
              key={item.id}
              className="flex gap-3 rounded-card border border-card-border bg-surface p-3 shadow-card"
            >
              <div className="relative aspect-[4/5] w-16 shrink-0 self-start overflow-hidden rounded-card bg-accent-soft">
                {item.mainImageUrl ? (
                  <Image
                    src={item.mainImageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="text-sm">
                  <p className="break-words font-semibold">{title}</p>
                  <p className="text-muted">
                    {[
                      item.priceAed ? formatAed(item.priceAed) : null,
                      item.seller.username
                        ? `@${item.seller.username}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {item.status.charAt(0) + item.status.slice(1).toLowerCase()}
                    {item.status === "REMOVED"
                      ? item.removedByAdmin
                        ? " by admin"
                        : " by seller"
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {visible ? (
                    <Link href={`/listing/${item.id}`}>
                      <Button size="sm" variant="ghost">
                        View
                      </Button>
                    </Link>
                  ) : null}
                  <ModerateListing
                    listingId={item.id}
                    title={title}
                    canRemove={
                      item.status === "ACTIVE" || item.status === "FLAGGED"
                    }
                    restoreLabel={
                      item.removedByAdmin
                        ? "Restore"
                        : item.status === "FLAGGED"
                          ? "Keep live"
                          : undefined
                    }
                  />
                </div>
              </div>
            </li>
          );
        }}
      </AdminResults>
    </div>
  );
}
