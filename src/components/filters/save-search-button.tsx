"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { savedSearchBody, type FilterState } from "@/lib/filters";
import { useRequireAuth } from "@/lib/hooks";

/** "Notify me": saves the current search so new matches arrive as notifications. */
export function SaveSearchButton({
  q,
  filters,
  variant = "outline",
}: {
  q?: string;
  filters: FilterState;
  variant?: "outline" | "primary";
}) {
  const requireAuth = useRequireAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const body = savedSearchBody(q, filters);
  const key = JSON.stringify(body);

  const save = useMutation({
    mutationFn: () =>
      apiFetch("/users/me/saved-searches", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      setSavedKey(key);
      qc.invalidateQueries({ queryKey: ["saved-searches"] });
      toast("We'll notify you when new matches arrive", "success");
    },
    onError: (e) => toast("Could not save this search", "error", e),
  });

  if (!body) return null;
  const done = savedKey === key;

  return (
    <Button
      variant={variant}
      disabled={save.isPending || done}
      onClick={() => {
        if (!requireAuth()) return;
        save.mutate();
      }}
    >
      {done ? (
        <>
          <BellRing className="mr-2 h-4 w-4" />
          Saved. We will notify you
        </>
      ) : (
        <>
          <Bell className="mr-2 h-4 w-4" />
          Notify me about new matches
        </>
      )}
    </Button>
  );
}
