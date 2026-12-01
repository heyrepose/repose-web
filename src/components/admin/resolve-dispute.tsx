"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { formatAed, cn } from "@/lib/utils";

type Resolution = "REFUND_BUYER" | "PAY_SELLER";

type Props = {
  orderId: string;
  totalAed: string;
  commissionAed: string | null;
  shipped: boolean;
  /** Set when an earlier attempt didn't finish; only it can be retried. */
  started: Resolution | null;
};

/** The two ways to settle a dispute, with a reason and a confirmation. */
export function ResolveDispute({
  orderId,
  totalAed,
  commissionAed,
  shipped,
  started,
}: Props) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [choice, setChoice] = useState<Resolution | null>(started);
  const [note, setNote] = useState("");
  const [confirming, setConfirming] = useState(false);

  const sellerAmount = Number(totalAed) - Number(commissionAed ?? 0);
  const options: Array<{ value: Resolution; title: string; detail: string }> = [
    {
      value: "REFUND_BUYER",
      title: "Refund the buyer",
      detail: `${formatAed(totalAed)} goes back to the buyer in full. ${
        shipped
          ? "The item stays off sale, since it has been shipped."
          : "The item goes back on sale."
      }`,
    },
    {
      value: "PAY_SELLER",
      title: "Pay the seller",
      detail: `${formatAed(sellerAmount)} goes to the seller's wallet after commission.`,
    },
  ];

  const resolve = useMutation({
    mutationFn: () =>
      apiFetch(`/admin/orders/${orderId}/resolve-dispute`, {
        method: "POST",
        body: JSON.stringify({ resolution: choice, note: note.trim() }),
      }),
    onSuccess: () => toast("Dispute resolved", "success"),
    onError: (e) => toast("Could not resolve the dispute", "error", e),
    onSettled: () => {
      setConfirming(false);
      // Refresh either way: a failed attempt can change what is allowed next.
      void queryClient.invalidateQueries({ queryKey: ["admin-order"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });

  const chosen = options.find((o) => o.value === choice);

  return (
    <section className="flex flex-col gap-3 rounded-card border-2 border-primary bg-surface p-4">
      <h2 className="text-base font-bold">Resolve this dispute</h2>
      {started ? (
        <p className="text-sm font-semibold" role="status">
          An earlier attempt was not confirmed. Try the same decision again.
        </p>
      ) : null}
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Decision</legend>
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex cursor-pointer gap-3 rounded-card border-2 p-3",
              choice === option.value
                ? "border-primary bg-accent-soft"
                : "border-card-border",
              started && started !== option.value && "opacity-50",
            )}
          >
            <input
              type="radio"
              name="resolution"
              checked={choice === option.value}
              disabled={Boolean(started) && started !== option.value}
              onChange={() => setChoice(option.value)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
            />
            <span>
              <span className="block text-sm font-bold">{option.title}</span>
              <span className="block text-xs text-muted">{option.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Textarea
        label="Reason (kept on record)"
        value={note}
        maxLength={2000}
        onChange={(e) => setNote(e.target.value)}
        placeholder="What you checked and why you decided this"
      />
      <Button
        disabled={!choice || note.trim().length < 5 || resolve.isPending}
        onClick={() => setConfirming(true)}
      >
        Review decision
      </Button>

      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        onConfirm={() => resolve.mutate()}
        title={`${chosen?.title ?? "Resolve"}?`}
        description={`${chosen?.detail ?? ""} This moves real money and cannot be undone. Both people are notified.`}
        confirmLabel={chosen?.title ?? "Confirm"}
        busy={resolve.isPending}
      />
    </section>
  );
}
