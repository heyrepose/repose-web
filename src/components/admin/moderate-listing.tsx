"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";

type Props = {
  listingId: string;
  title: string;
  /** Offer to take the listing down. */
  canRemove?: boolean;
  /** Label for putting it back or keeping it up; omit to hide. */
  restoreLabel?: string;
};

/** Remove and restore buttons for one listing, each confirmed first. */
export function ModerateListing({
  listingId,
  title,
  canRemove,
  restoreLabel,
}: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState<"REMOVED" | "ACTIVE" | null>(null);

  const moderate = useMutation({
    mutationFn: (status: "REMOVED" | "ACTIVE") =>
      apiFetch(`/admin/listings/${listingId}/moderate`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (_, status) => {
      setPending(null);
      for (const key of ["admin-listings", "admin-reports", "admin-dashboard"]) {
        void queryClient.invalidateQueries({ queryKey: [key] });
      }
      toast(
        status === "REMOVED" ? "Listing removed" : "Listing is live",
        "success",
      );
    },
    onError: (e) => toast("Could not update the listing", "error", e),
  });

  const removing = pending === "REMOVED";

  return (
    <>
      {restoreLabel ? (
        <Button size="sm" onClick={() => setPending("ACTIVE")}>
          {restoreLabel}
        </Button>
      ) : null}
      {canRemove ? (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setPending("REMOVED")}
        >
          Remove
        </Button>
      ) : null}
      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) moderate.mutate(pending);
        }}
        title={removing ? "Remove this listing?" : "Make this listing live?"}
        description={
          removing
            ? `“${title}” will be hidden from buyers and the seller will be told.`
            : `“${title}” will be visible to buyers and any reports on it are closed.`
        }
        confirmLabel={removing ? "Remove" : "Confirm"}
        destructive={removing}
        busy={moderate.isPending}
      />
    </>
  );
}
