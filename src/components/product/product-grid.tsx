"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ProductCardItem } from "@repose/api-types";
import { ProductCard } from "./product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { apiFetch } from "@/lib/api-client";
import { useAuth, useRequireAuth } from "@/lib/hooks";
import { useToast } from "@/components/ui/toast";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";
import { PackageOpen } from "lucide-react";
import { useState } from "react";

type Props = {
  items: ProductCardItem[];
  className?: string;
  emptyMessage?: string;
  emptyTitle?: string;
  /** Enable save hearts (requires auth gate) */
  enableSave?: boolean;
  savedIds?: Set<string> | string[];
};

export function ProductGrid({
  items,
  className,
  emptyMessage = "Nothing here yet — check back soon.",
  emptyTitle = "No listings",
  enableSave = true,
  savedIds,
}: Props) {
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const { user, isAuthenticated } = useAuth();

  // Fills the hearts for pieces saved earlier (the 50 most recent).
  const { data: wishlist } = useQuery({
    queryKey: ["saved-ids", user?.id],
    queryFn: async () => {
      const rows = await apiFetch<ProductCardItem[]>(
        "/listings/saved?limit=50",
      );
      return rows.map((row) => row.id);
    },
    enabled: enableSave && isAuthenticated,
    staleTime: 60_000,
  });
  // What the visitor changed here wins over what was loaded.
  const [changed, setChanged] = useState<Record<string, boolean>>({});
  const known = new Set([...(savedIds ?? []), ...(wishlist ?? [])]);
  const isSaved = (id: string) =>
    isAuthenticated && (changed[id] ?? known.has(id));

  const saveMutation = useMutation({
    mutationFn: async ({
      id,
      currentlySaved,
    }: {
      id: string;
      currentlySaved: boolean;
    }) => {
      if (currentlySaved) {
        await apiFetch(`/listings/${id}/save`, { method: "DELETE" });
        return false;
      }
      await apiFetch(`/listings/${id}/save`, { method: "POST" });
      return true;
    },
    onSuccess: (next, { id }) => {
      setChanged((prev) => ({ ...prev, [id]: next }));
      void qc.invalidateQueries({ queryKey: ["saved"] });
      void qc.invalidateQueries({ queryKey: ["saved-ids"] });
      toast(next ? "Saved" : "Removed from saved", "success");
    },
    onError: (e) => toast("Could not update saved item", "error", e),
  });

  if (!items.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyMessage}
        icon={<PackageOpen className="h-6 w-6" />}
      />
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 2xl:grid-cols-5",
        className,
      )}
    >
      {items.map((item, i) => (
        <Reveal key={item.id} delay={(i % 6) * 70}>
          <ProductCard
            item={item}
            saved={isSaved(item.id)}
            onSave={
              enableSave
                ? (id) => {
                    if (!requireAuth()) return;
                    saveMutation.mutate({
                      id,
                      currentlySaved: isSaved(id),
                    });
                  }
                : undefined
            }
          />
        </Reveal>
      ))}
    </div>
  );
}
