"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";

/** Marks every open report on a person as reviewed. It restricts nothing by itself. */
export function ResolveUserReports({
  userId,
  name,
}: {
  userId: string;
  name: string;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const resolve = useMutation({
    mutationFn: () =>
      apiFetch(`/admin/user-reports/${userId}/resolve`, { method: "POST" }),
    onSuccess: () => {
      toast("Reports marked as reviewed", "success");
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["admin-user-reports"] });
    },
    onError: (e) => toast("Could not resolve", "error", e),
  });

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Mark reviewed
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => resolve.mutate()}
        busy={resolve.isPending}
        title={`Mark reports on ${name} as reviewed?`}
        description="This closes the open reports. To restrict the account, change its status in Customers."
        confirmLabel="Mark reviewed"
      />
    </>
  );
}
