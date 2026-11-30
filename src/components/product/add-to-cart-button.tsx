"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { useRequireAuth } from "@/lib/hooks";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AddToCartButton({
  listingId,
  className,
}: {
  listingId: string;
  className?: string;
}) {
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () =>
      apiFetch("/cart/items", {
        method: "POST",
        body: JSON.stringify({ listingId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      toast("Added to bag", "success");
    },
    onError: (e) => {
      toast("Could not add to bag", "error", e);
    },
  });

  return (
    <Button
      variant="outline"
      className={cn("w-full", className)}
      disabled={mutation.isPending}
      onClick={() => {
        if (!requireAuth()) return;
        mutation.mutate();
      }}
    >
      <ShoppingBag className="h-4 w-4" strokeWidth={2} />
      {mutation.isPending ? "Adding…" : "Add to bag"}
    </Button>
  );
}
