"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  DataTable,
  PageHeader,
  singlePage,
  StatusBadge,
} from "@/components/admin/ui";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

type Category = {
  id: string;
  name: string;
  slug: string;
  isActive?: boolean;
  sortOrder?: number;
};

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [pending, setPending] = useState<{
    id: string;
    isActive: boolean;
    name: string;
  } | null>(null);

  const categories = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiFetch<Category[]>("/admin/categories"),
  });
  const { data } = categories;

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiFetch(`/admin/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
      setPending(null);
      toast(
        vars.isActive ? "Category shown" : "Category hidden",
        "success",
      );
    },
    onError: (e) =>
      toast("Could not update category", "error", e),
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Categories"
        description="Hidden categories don't appear in the shop and can't be listed in."
      />

      <DataTable
        title="Categories"
        total={data?.length}
        list={singlePage(categories)}
        rowKey={(c) => c.id}
        empty="No categories."
        columns={[
          {
            header: "Name",
            cell: (c) => <span className="font-bold">{c.name}</span>,
          },
          { header: "Address", cell: (c) => c.slug },
          {
            header: "Status",
            cell: (c) =>
              c.isActive === false ? (
                <StatusBadge status="HIDDEN" />
              ) : (
                <StatusBadge status="VISIBLE" />
              ),
          },
          {
            header: "Change",
            cell: (c) => (
              <Button
                size="sm"
                variant="outline"
                disabled={toggle.isPending}
                onClick={() => {
                  if (c.isActive === false) {
                    toggle.mutate({ id: c.id, isActive: true });
                  } else {
                    setPending({ id: c.id, isActive: false, name: c.name });
                  }
                }}
              >
                {c.isActive === false ? "Show" : "Hide"}
              </Button>
            ),
          },
        ]}
      />

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) toggle.mutate(pending);
        }}
        title="Hide this category?"
        description={`${pending?.name ?? "This category"} will be hidden from public navigation until shown again.`}
        confirmLabel="Hide"
        destructive
        busy={toggle.isPending}
      />
    </div>
  );
}
