"use client";

import Image from "@/components/ui/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import { ModerateListing } from "@/components/admin/moderate-listing";
import {
  DataTable,
  Facts,
  FIELD,
  PageHeader,
  SearchField,
  SidePanel,
  StatTiles,
  StatusBadge,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { readable, shortDate, useAdmin } from "@/lib/admin";
import { useAdminList } from "@/lib/use-admin-list";
import { formatAed } from "@/lib/utils";

type Status = "ACTIVE" | "DRAFT" | "SOLD" | "REMOVED" | "FLAGGED";

type Listing = {
  id: string;
  title: string | null;
  status: Status;
  priceAed: string | null;
  mainImageUrl: string | null;
  seller: { id: string; username: string | null };
  removedByAdmin: boolean;
  createdAt: string;
};

const STATUSES: Status[] = ["ACTIVE", "FLAGGED", "REMOVED", "SOLD", "DRAFT"];

const title = (l: Listing) => l.title || "Untitled draft";
const statusLabel = (l: Listing) =>
  l.status === "REMOVED"
    ? `Removed by ${l.removedByAdmin ? "staff" : "seller"}`
    : readable(l.status);

export default function AdminListingsPage() {
  const { can } = useAdmin();
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [resets, setResets] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const closePanel = useCallback(() => setSelected(null), []);

  const list = useAdminList<Listing>("admin-listings", "/admin/listings", {
    q,
    status,
  });
  // Read from the list, so the panel follows a moderation change.
  const open = list.rows.find((l) => l.id === selected);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Listings" description="Everything sellers have listed." />
      <StatTiles
        active={status}
        onSelect={setStatus}
        tiles={[
          { value: "", label: "All listings", count: list.counts?.ALL },
          ...STATUSES.map((value) => ({
            value,
            label: readable(value),
            count: list.counts ? (list.counts[value] ?? 0) : undefined,
          })),
        ]}
      />
      <DataTable
        title="Listings"
        list={list}
        rowKey={(l) => l.id}
        onRowClick={(l) => setSelected(l.id)}
        actions={(l) => [
          { label: "View details", onSelect: () => setSelected(l.id) },
        ]}
        empty="No listings match."
        onReset={
          q || status
            ? () => {
                setQ("");
                setStatus("");
                setResets((n) => n + 1);
              }
            : undefined
        }
        filters={
          <>
            <SearchField
              key={resets}
              placeholder="Title, brand or seller"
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
                  {readable(s)}
                </option>
              ))}
            </select>
          </>
        }
        columns={[
          {
            header: "Item",
            cell: (l) => (
              <span className="flex min-w-[220px] items-center gap-3">
                <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-[6px] bg-accent-soft">
                  {l.mainImageUrl ? (
                    <Image
                      src={l.mainImageUrl}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  ) : null}
                </span>
                <span className="line-clamp-2 font-semibold">{title(l)}</span>
              </span>
            ),
          },
          { header: "Seller", cell: (l) => l.seller.username },
          {
            header: "Price",
            cell: (l) => (
              <span className="whitespace-nowrap tabular-nums">
                {l.priceAed ? formatAed(l.priceAed) : "—"}
              </span>
            ),
          },
          {
            header: "Status",
            cell: (l) => (
              <StatusBadge status={l.status} label={statusLabel(l)} />
            ),
          },
          {
            header: "Created",
            cell: (l) => (
              <span className="whitespace-nowrap">
                {shortDate(l.createdAt)}
              </span>
            ),
          },
        ]}
      />

      <SidePanel
        open={Boolean(open)}
        onClose={closePanel}
        title="Listing"
        footer={
          open && can("listings:moderate") ? (
            <div className="flex flex-wrap gap-3">
              <ModerateListing
                listingId={open.id}
                title={title(open)}
                canRemove={
                  open.status === "ACTIVE" || open.status === "FLAGGED"
                }
                restoreLabel={
                  open.removedByAdmin
                    ? "Restore"
                    : open.status === "FLAGGED"
                      ? "Keep live"
                      : undefined
                }
              />
            </div>
          ) : undefined
        }
      >
        {open ? (
          <div className="flex flex-col gap-4">
            <div className="relative mx-auto aspect-[4/5] w-48 overflow-hidden rounded-card bg-accent-soft">
              {open.mainImageUrl ? (
                <Image
                  src={open.mainImageUrl}
                  alt=""
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              ) : null}
            </div>
            <h3 className="text-center text-lg font-bold">{title(open)}</h3>
            <div className="rounded-card border border-card-border bg-surface px-3 py-1">
              <Facts
                rows={[
                  ["Status", statusLabel(open)],
                  [
                    "Price",
                    open.priceAed ? formatAed(open.priceAed) : "Not set",
                  ],
                  ["Seller", open.seller.username],
                  ["Created", shortDate(open.createdAt)],
                ]}
              />
            </div>
            {open.status === "ACTIVE" || open.status === "SOLD" ? (
              <Link href={`/listing/${open.id}`} target="_blank">
                <Button variant="outline" className="w-full">
                  Open in the shop
                </Button>
              </Link>
            ) : null}
          </div>
        ) : null}
      </SidePanel>
    </div>
  );
}
