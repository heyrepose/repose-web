"use client";

import { UserPlus } from "lucide-react";
import { useCallback, useState } from "react";
import {
  AddStaffPanel,
  StaffPanel,
  TemporaryPassword,
  useRoles,
  type StaffRow,
} from "@/components/admin/staff-panels";
import {
  DataTable,
  FIELD,
  PageHeader,
  SearchField,
  StatTiles,
  StatusBadge,
} from "@/components/admin/ui";
import { Avatar } from "@/components/chat/avatar";
import { Button } from "@/components/ui/button";
import { dateTime, useAdmin } from "@/lib/admin";
import { useAdminList } from "@/lib/use-admin-list";

type Password = { name: string; email: string; password: string };

export default function AdminStaffPage() {
  const me = useAdmin();
  const { data: roles } = useRoles();
  const [status, setStatus] = useState("");
  const [roleId, setRoleId] = useState("");
  const [q, setQ] = useState("");
  const [resets, setResets] = useState(0);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [password, setPassword] = useState<Password | null>(null);
  const closeAdd = useCallback(() => setAdding(false), []);
  const closePanel = useCallback(() => setSelected(null), []);

  const list = useAdminList<StaffRow>("admin-staff", "/admin/staff", {
    q,
    status,
    roleId,
  });
  const systemRole = roles?.find((r) => r.isSystem)?.id;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Staff"
        description="Repose employees who can use this panel. They are not buyers or sellers."
        actions={
          <Button size="sm" onClick={() => setAdding(true)}>
            <UserPlus className="h-4 w-4" aria-hidden />
            Add staff
          </Button>
        }
      />
      <StatTiles
        active={roleId && roleId === systemRole ? "SUPER_ADMIN" : status}
        onSelect={(value) => {
          setStatus(value === "SUPER_ADMIN" ? "" : value);
          setRoleId(value === "SUPER_ADMIN" ? (systemRole ?? "") : "");
        }}
        tiles={[
          { value: "", label: "All staff", count: list.counts?.ALL },
          { value: "ACTIVE", label: "Active", count: list.counts?.ACTIVE },
          {
            value: "DEACTIVATED",
            label: "Deactivated",
            count: list.counts?.DEACTIVATED,
          },
          {
            value: "SUPER_ADMIN",
            label: "Super Admins",
            count: list.counts?.SUPER_ADMIN,
          },
        ]}
      />
      <DataTable
        title="Staff"
        list={list}
        rowKey={(s) => s.id}
        onRowClick={(s) => setSelected(s.id)}
        actions={(s) => [
          { label: "View and edit", onSelect: () => setSelected(s.id) },
        ]}
        empty="No staff match."
        onReset={
          q || status || roleId
            ? () => {
                setQ("");
                setStatus("");
                setRoleId("");
                setResets((n) => n + 1);
              }
            : undefined
        }
        filters={
          <>
            <SearchField
              key={resets}
              placeholder="Name, email or phone"
              onSearch={setQ}
            />
            <select
              className={FIELD}
              aria-label="Role"
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
            >
              <option value="">All roles</option>
              {roles?.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              className={FIELD}
              aria-label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="DEACTIVATED">Deactivated</option>
            </select>
          </>
        }
        columns={[
          {
            header: "Name",
            cell: (s) => (
              <span className="flex min-w-[200px] items-center gap-3">
                <Avatar name={s.fullName} size={36} />
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {s.fullName}
                    {s.id === me.id ? " (you)" : ""}
                  </span>
                  <span className="block truncate text-xs text-muted">
                    {s.email}
                  </span>
                </span>
              </span>
            ),
          },
          {
            header: "Role",
            cell: (s) => (
              <StatusBadge
                status="ROLE"
                label={s.role.name}
                tone={s.role.isSystem ? "strong" : "good"}
              />
            ),
          },
          { header: "Phone", cell: (s) => s.phone ?? "—" },
          {
            header: "Status",
            cell: (s) => (
              <StatusBadge
                status={s.status}
                tone={s.status === "ACTIVE" ? "good" : "alert"}
              />
            ),
          },
          {
            header: "Last sign in",
            cell: (s) => (
              <span className="whitespace-nowrap">
                {s.lastLoginAt ? dateTime(s.lastLoginAt) : "Never"}
              </span>
            ),
          },
        ]}
      />

      <AddStaffPanel open={adding} onClose={closeAdd} onCreated={setPassword} />
      <StaffPanel
        key={selected ?? "closed"}
        staffId={selected}
        onClose={closePanel}
        onPassword={setPassword}
      />
      <TemporaryPassword value={password} onClose={() => setPassword(null)} />
    </div>
  );
}
