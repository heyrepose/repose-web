"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { AdminFilters, AdminResults } from "@/components/admin/admin-list";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api-client";
import { usePagedList } from "@/lib/paged";

type Status = "ACTIVE" | "SUSPENDED" | "BANNED";

type AdminUser = {
  id: string;
  fullName: string;
  username: string | null;
  email: string | null;
  phone: string | null;
  role: string;
  status: Status;
  listingCount: number;
  createdAt: string;
};

const STATUSES = [
  { value: "", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "SUSPENDED", label: "Suspended" },
  { value: "BANNED", label: "Banned" },
] as const;

const ACTIONS: Record<
  Status,
  { title: string; confirm: string; description: string; done: string }
> = {
  SUSPENDED: {
    title: "Suspend this user?",
    confirm: "Suspend",
    description:
      "They are signed out at once and cannot log in until reactivated. Their listings stay visible.",
    done: "User suspended",
  },
  BANNED: {
    title: "Ban this user?",
    confirm: "Ban",
    description:
      "They are signed out at once and cannot log in. Their listings stay visible.",
    done: "User banned",
  },
  ACTIVE: {
    title: "Reactivate this user?",
    confirm: "Reactivate",
    description: "They will be able to log in again.",
    done: "User reactivated",
  },
};

export default function AdminUsersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | Status>("");
  const [pending, setPending] = useState<{
    user: AdminUser;
    next: Status;
  } | null>(null);

  const params = new URLSearchParams({ limit: "20" });
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  const list = usePagedList<AdminUser>(
    ["admin-users", q, status],
    `/admin/users?${params.toString()}`,
  );

  const update = useMutation({
    mutationFn: ({ user, next }: { user: AdminUser; next: Status }) =>
      apiFetch(`/admin/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      }),
    onSuccess: (_, { next }) => {
      setPending(null);
      void queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast(ACTIONS[next].done, "success");
    },
    onError: (e) => toast("Could not update the user", "error", e),
  });

  const action = pending ? ACTIONS[pending.next] : null;

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Users</h1>
      <AdminFilters
        placeholder="Name, username, email or phone"
        statuses={STATUSES}
        status={status}
        onSearch={setQ}
        onStatus={setStatus}
      />
      <AdminResults list={list} emptyTitle="No users found">
        {(user) => (
          <li
            key={user.id}
            className="flex flex-col gap-3 rounded-card border border-card-border bg-surface p-4 shadow-card sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 text-sm">
              <p className="font-semibold">
                {user.fullName}
                {user.role === "ADMIN" ? " · Admin" : ""}
              </p>
              <p className="break-words text-muted">
                {[
                  user.username ? `@${user.username}` : null,
                  user.email,
                  user.phone,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-1 text-xs text-muted">
                {user.status.charAt(0) + user.status.slice(1).toLowerCase()} ·{" "}
                {user.listingCount}{" "}
                {user.listingCount === 1 ? "listing" : "listings"} · joined{" "}
                {new Date(user.createdAt).toLocaleDateString("en-GB")}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {user.username ? (
                <Link href={`/seller/${user.username}`}>
                  <Button size="sm" variant="ghost">
                    Profile
                  </Button>
                </Link>
              ) : null}
              {user.role === "ADMIN" ? null : user.status === "ACTIVE" ? (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPending({ user, next: "SUSPENDED" })}
                  >
                    Suspend
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPending({ user, next: "BANNED" })}
                  >
                    Ban
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setPending({ user, next: "ACTIVE" })}
                >
                  Reactivate
                </Button>
              )}
            </div>
          </li>
        )}
      </AdminResults>

      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) update.mutate(pending);
        }}
        title={action?.title ?? ""}
        description={
          pending ? `${pending.user.fullName}. ${action?.description}` : ""
        }
        confirmLabel={action?.confirm ?? "Confirm"}
        destructive={pending?.next !== "ACTIVE"}
        busy={update.isPending}
      />
    </div>
  );
}
