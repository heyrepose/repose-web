"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import {
  CustomerPanel,
  type CustomerStatus,
} from "@/components/admin/customer-panel";
import { ReasonDialog } from "@/components/admin/reason-dialog";
import {
  DataTable,
  FIELD,
  PageHeader,
  SearchField,
  StatTiles,
  StatusBadge,
  Tabs,
} from "@/components/admin/ui";
import { Avatar } from "@/components/chat/avatar";
import { useToast } from "@/components/ui/toast";
import { shortDate, useAdmin } from "@/lib/admin";
import { apiFetch } from "@/lib/api-client";
import { useAdminList } from "@/lib/use-admin-list";

type Row = {
  id: string;
  fullName: string;
  username: string | null;
  avatarUrl: string | null;
  email: string | null;
  phone: string | null;
  status: CustomerStatus;
  listingCount: number;
  orderCount: number;
  createdAt: string;
};

const KINDS = [
  { value: "", label: "Everyone" },
  { value: "BUYERS", label: "Buyers" },
  { value: "SELLERS", label: "Sellers" },
] as const;

const ACTIONS: Record<
  CustomerStatus,
  { title: string; confirm: string; description: string; done: string }
> = {
  SUSPENDED: {
    title: "Suspend this account?",
    confirm: "Suspend",
    description:
      "They are signed out at once and cannot log in until reactivated. Their listings stay visible.",
    done: "Account suspended",
  },
  BANNED: {
    title: "Ban this account?",
    confirm: "Ban",
    description:
      "They are signed out at once and cannot log in. Their listings stay visible.",
    done: "Account banned",
  },
  ACTIVE: {
    title: "Reactivate this account?",
    confirm: "Reactivate",
    description: "They will be able to log in again.",
    done: "Account reactivated",
  },
};

export default function AdminCustomersPage() {
  const { can } = useAdmin();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [resets, setResets] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    id: string;
    fullName: string;
    next: CustomerStatus;
  } | null>(null);
  const closePanel = useCallback(() => setSelected(null), []);

  const list = useAdminList<Row>("admin-customers", "/admin/users", {
    q,
    status,
    kind,
  });

  const update = useMutation({
    mutationFn: ({ reason }: { reason: string }) =>
      apiFetch(`/admin/users/${pending!.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: pending!.next,
          ...(reason ? { note: reason } : {}),
        }),
      }),
    onSuccess: () => {
      toast(ACTIONS[pending!.next].done, "success");
      setPending(null);
      void queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-customer"] });
    },
    onError: (e) => toast("Could not update the account", "error", e),
  });

  const ask = (c: { id: string; fullName: string }, next: CustomerStatus) => {
    setSelected(null);
    setPending({ id: c.id, fullName: c.fullName, next });
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Buyers and sellers"
        description="The people who use the shop. Staff accounts are managed separately."
      />
      <Tabs tabs={KINDS} value={kind} onChange={setKind} />
      <StatTiles
        active={status}
        onSelect={setStatus}
        tiles={[
          { value: "", label: "All accounts", count: list.counts?.ALL },
          ...(["ACTIVE", "SUSPENDED", "BANNED"] as const).map((value) => ({
            value,
            label: value.charAt(0) + value.slice(1).toLowerCase(),
            count: list.counts ? (list.counts[value] ?? 0) : undefined,
          })),
        ]}
      />
      <DataTable
        title={KINDS.find((k) => k.value === kind)!.label}
        list={list}
        rowKey={(c) => c.id}
        onRowClick={(c) => setSelected(c.id)}
        empty="No accounts match."
        actions={(c) => [
          { label: "View details", onSelect: () => setSelected(c.id) },
          ...(!can("customers:suspend")
            ? []
            : c.status === "ACTIVE"
              ? [
                  { label: "Suspend", onSelect: () => ask(c, "SUSPENDED") },
                  ...(can("customers:ban")
                    ? [{ label: "Ban", onSelect: () => ask(c, "BANNED") }]
                    : []),
                ]
              : c.status === "SUSPENDED" || can("customers:ban")
                ? [{ label: "Reactivate", onSelect: () => ask(c, "ACTIVE") }]
                : []),
        ]}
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
              placeholder={
                can("customers:contact")
                  ? "Name, username, email or phone"
                  : "Name or username"
              }
              onSearch={setQ}
            />
            <select
              className={FIELD}
              aria-label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="BANNED">Banned</option>
            </select>
          </>
        }
        columns={[
          {
            header: "Name",
            cell: (c) => (
              <span className="flex min-w-[180px] items-center gap-3">
                <Avatar name={c.fullName} url={c.avatarUrl} size={36} />
                <span className="min-w-0">
                  <span className="block truncate font-bold">{c.fullName}</span>
                  <span className="block truncate text-xs text-muted">
                    {c.username ? `@${c.username}` : "—"}
                  </span>
                </span>
              </span>
            ),
          },
          {
            header: "Contact",
            cell: (c) => (
              <span className="block text-xs">
                <span className="block">{c.email ?? "—"}</span>
                <span className="block text-muted">{c.phone}</span>
              </span>
            ),
          },
          { header: "Orders", cell: (c) => c.orderCount },
          { header: "Listings", cell: (c) => c.listingCount },
          { header: "Status", cell: (c) => <StatusBadge status={c.status} /> },
          {
            header: "Joined",
            cell: (c) => (
              <span className="whitespace-nowrap">
                {shortDate(c.createdAt)}
              </span>
            ),
          },
        ]}
      />

      <CustomerPanel
        key={selected ?? "closed"}
        customerId={selected}
        onClose={closePanel}
        onChangeStatus={ask}
      />
      <ReasonDialog
        open={Boolean(pending)}
        title={pending ? ACTIONS[pending.next].title : ""}
        description={
          pending
            ? `${pending.fullName}. ${ACTIONS[pending.next].description}`
            : ""
        }
        confirmLabel={pending ? ACTIONS[pending.next].confirm : "Confirm"}
        busy={update.isPending}
        onClose={() => setPending(null)}
        onConfirm={(reason) => update.mutate({ reason })}
      />
    </div>
  );
}
