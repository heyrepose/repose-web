"use client";

import { ListingRowsSkeleton } from "@/components/ui/page-skeletons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import type { ProductCardItem } from "@repose/api-types";
import {
  EyeOff,
  Package,
  Pencil,
  Plus,
  Share2,
  Tag,
  Trash2,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { usePagedList } from "@/lib/paged";
import { LoadMore } from "@/components/ui/load-more";
import { shareLink } from "@/lib/share";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { PanelHeader } from "@/components/profile/panel-header";
import { Segmented } from "@/components/ui/segmented";
import { LoadError } from "@/components/ui/loading";

type InventoryItem = ProductCardItem & {
  status?: string;
  viewCount?: number;
};

function continueHref(item: InventoryItem): string {
  // Flow: details → condition-price → photos → checkout
  if (!item.title) return `/sell/${item.id}/details`;
  if (!item.priceAed || !item.condition) {
    return `/sell/${item.id}/condition-price`;
  }
  if (!item.mainImageUrl) return `/sell/${item.id}/photos`;
  return `/sell/${item.id}/checkout`;
}

export default function MyListingsPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [status, setStatus] = useState<"ACTIVE" | "SOLD" | "DRAFT">("ACTIVE");
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [unpublishId, setUnpublishId] = useState<string | null>(null);
  const [priceItem, setPriceItem] = useState<InventoryItem | null>(null);
  const [priceAed, setPriceAed] = useState("");

  const list = usePagedList<InventoryItem>(
    ["my-listings", status],
    `/users/me/listings?status=${status}&limit=20`,
  );
  const { items: data, isLoading, error, refetch } = list;

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/listings/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      setRemoveId(null);
      void qc.invalidateQueries({ queryKey: ["my-listings"] });
      toast("Listing removed", "success");
    },
    onError: (e) => toast("Could not remove", "error", e),
  });

  const unpublish = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/listings/${id}/unpublish`, { method: "PATCH" }),
    onSuccess: () => {
      setUnpublishId(null);
      void qc.invalidateQueries({ queryKey: ["my-listings"] });
      toast("Listing unpublished — publish again when ready", "success");
    },
    onError: (e) => toast("Could not unpublish", "error", e),
  });

  const updatePrice = useMutation({
    mutationFn: () =>
      apiFetch(`/listings/${priceItem!.id}`, {
        method: "PATCH",
        body: JSON.stringify({ priceAed }),
      }),
    onSuccess: () => {
      setPriceItem(null);
      void qc.invalidateQueries({ queryKey: ["my-listings"] });
      toast("Price updated", "success");
    },
    onError: (e) => toast("Could not update price", "error", e),
  });

  const relist = useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ id: string }>(`/listings/${id}/relist`, { method: "POST" }),
    onSuccess: (data) => {
      toast("Draft created", "success");
      void qc.invalidateQueries({ queryKey: ["my-listings"] });
      window.location.href = `/sell/${data.id}/edit`;
    },
    onError: (e) => toast("Could not relist", "error", e),
  });

  async function shareItem(item: InventoryItem) {
    const url = `${window.location.origin}/listing/${item.id}`;
    const result = await shareLink(url, item.title ?? "Repose listing");
    if (result === "copied") toast("Link copied", "success");
    if (result === "failed") toast("Could not copy link", "error");
  }

  const pill =
    "inline-flex h-8 items-center gap-1.5 rounded-pill bg-bg px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-surface disabled:opacity-50";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PanelHeader
        eyebrow="Selling"
        title="My listings"
        subtitle="Manage what's in your closet."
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

      <Segmented
        label="Listing status"
        value={status}
        onChange={setStatus}
        size="sm"
        options={[
          { value: "ACTIVE", label: "Active" },
          { value: "SOLD", label: "Sold" },
          { value: "DRAFT", label: "Drafts" },
        ]}
        className="sm:max-w-sm"
      />

      {isLoading ? (
        <ListingRowsSkeleton rows={3} />
      ) : error ? (
        <LoadError
          message="Could not load listings."
          onRetry={refetch}
        />
      ) : !(data ?? []).length ? (
        <EmptyState
          title="Nothing here"
          description={
            status === "DRAFT"
              ? "Start a listing — unfinished drafts show up here."
              : "List something from your closet."
          }
          icon={<Package className="h-6 w-6" />}
          action={
            <Link href="/sell">
              <Button>Sell an item</Button>
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-card-border">
          {(data ?? []).map((item) => (
            <li key={item.id} className="flex gap-4 py-4">
              <Link
                href={
                  status === "DRAFT"
                    ? continueHref(item)
                    : `/listing/${item.id}`
                }
                className="relative aspect-[4/5] w-20 shrink-0 self-start overflow-hidden rounded-[12px] bg-[#ebe6dc] sm:w-24"
              >
                {item.mainImageUrl ? (
                  <Image
                    src={item.mainImageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                ) : null}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="line-clamp-2 text-[15px] font-semibold leading-snug">
                    {item.title || "Untitled draft"}
                  </p>
                  {item.priceAed ? (
                    <span className="shrink-0 text-base font-bold tabular-nums text-primary">
                      {formatAed(item.priceAed)}
                    </span>
                  ) : null}
                </div>
                {typeof item.viewCount === "number" ? (
                  <p className="mt-0.5 text-xs text-muted">
                    {item.viewCount} {item.viewCount === 1 ? "view" : "views"}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {status === "DRAFT" ? (
                    <>
                      <Link
                        href={continueHref(item)}
                        className="inline-flex h-8 items-center rounded-pill bg-primary px-4 text-xs font-semibold text-surface transition-opacity hover:opacity-90"
                      >
                        Continue
                      </Link>
                      {item.mainImageUrl && item.title && item.priceAed ? (
                        <Link
                          href={`/sell/${item.id}/condition-price`}
                          className={pill}
                        >
                          Publish
                        </Link>
                      ) : null}
                    </>
                  ) : null}
                  {status === "ACTIVE" ? (
                    <>
                      <Link href={`/sell/${item.id}/edit`} className={pill}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                      <button
                        type="button"
                        className={pill}
                        onClick={() => {
                          setPriceItem(item);
                          setPriceAed(item.priceAed ?? "");
                        }}
                      >
                        <Tag className="h-3.5 w-3.5" />
                        Price
                      </button>
                      <button
                        type="button"
                        className={pill}
                        onClick={() => void shareItem(item)}
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share
                      </button>
                      <button
                        type="button"
                        className={pill}
                        onClick={() => setUnpublishId(item.id)}
                      >
                        <EyeOff className="h-3.5 w-3.5" />
                        Unpublish
                      </button>
                    </>
                  ) : null}
                  {status === "SOLD" ? (
                    <button
                      type="button"
                      className="inline-flex h-8 items-center rounded-pill bg-primary px-4 text-xs font-semibold text-surface transition-opacity hover:opacity-90 disabled:opacity-50"
                      disabled={relist.isPending}
                      onClick={() => relist.mutate(item.id)}
                    >
                      Relist
                    </button>
                  ) : null}
                  {status !== "SOLD" ? (
                    <button
                      type="button"
                      className="inline-flex h-8 items-center gap-1.5 rounded-pill px-3 text-xs font-semibold text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                      onClick={() => setRemoveId(item.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  ) : (
                    <Link href={`/listing/${item.id}`} className={pill}>
                      View
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <LoadMore list={list} />

      <ConfirmDialog
        open={Boolean(removeId)}
        onClose={() => setRemoveId(null)}
        onConfirm={() => {
          if (removeId) remove.mutate(removeId);
        }}
        title="Delete listing?"
        description="This removes the listing from your closet."
        confirmLabel="Delete"
        destructive
        busy={remove.isPending}
      />
      <ConfirmDialog
        open={Boolean(unpublishId)}
        onClose={() => setUnpublishId(null)}
        onConfirm={() => {
          if (unpublishId) unpublish.mutate(unpublishId);
        }}
        title="Unpublish listing?"
        description="It moves to Drafts. Open it and tap Publish when you want it live again."
        confirmLabel="Unpublish"
        busy={unpublish.isPending}
      />

      <Sheet
        open={Boolean(priceItem)}
        onClose={() => setPriceItem(null)}
        title="Update price"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Price (AED)"
            value={priceAed}
            onChange={(e) => setPriceAed(e.target.value)}
          />
          <Button
            disabled={updatePrice.isPending || !priceAed}
            onClick={() => updatePrice.mutate()}
          >
            {updatePrice.isPending ? <Spinner className="h-4 w-4" /> : null}
            Save price
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
