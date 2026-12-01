"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  usePermissionGroups,
  useRoles,
  type StaffRole,
} from "@/components/admin/staff-panels";
import {
  DataTable,
  Field,
  FIELD,
  PageHeader,
  SidePanel,
  singlePage,
  StatusBadge,
} from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { shortDate } from "@/lib/admin";
import { ApiError, apiFetch } from "@/lib/api-client";

/** The role being edited; "new" when creating one. */
type Editing = StaffRole | "new" | null;

const errorText = (e: unknown) =>
  e instanceof ApiError ? e.message : "Something went wrong. Try again.";

function RolePanel({
  editing,
  onClose,
}: {
  editing: Editing;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: groups } = usePermissionGroups();
  const role = editing && editing !== "new" ? editing : null;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const locked = Boolean(role?.isSystem);

  useEffect(() => {
    setName(role?.name ?? "");
    setDescription(role?.description ?? "");
    setChosen(role?.permissions ?? []);
    setTried(false);
  }, [role]);

  const done = (message: string) => {
    void queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-staff"] });
    toast(message, "success");
    setDeleting(false);
    onClose();
  };

  const save = useMutation({
    mutationFn: () =>
      apiFetch(role ? `/admin/roles/${role.id}` : "/admin/roles", {
        method: role ? "PATCH" : "POST",
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          permissions: chosen,
        }),
      }),
    onSuccess: () => done(role ? "Role saved" : "Role created"),
  });

  const remove = useMutation({
    mutationFn: () =>
      apiFetch(`/admin/roles/${role!.id}`, { method: "DELETE" }),
    onSuccess: () => done("Role deleted"),
    onError: (e) => {
      setDeleting(false);
      toast(errorText(e), "error");
    },
  });

  const nameError =
    name.trim().length < 2 ? "Give the role a name." : undefined;

  const toggle = (keys: string[], on: boolean) =>
    setChosen((list) =>
      on
        ? Array.from(new Set([...list, ...keys]))
        : list.filter((k) => !keys.includes(k)),
    );

  const box = "h-5 w-5 shrink-0 accent-[var(--color-primary)]";

  return (
    <>
      <SidePanel
        open={Boolean(editing) && !deleting}
        onClose={onClose}
        title={locked ? "Super Admin" : role ? "Edit role" : "New role"}
        footer={
          locked ? undefined : (
            <div className="flex gap-3">
              {role ? (
                <Button variant="outline" onClick={() => setDeleting(true)}>
                  Delete
                </Button>
              ) : null}
              <Button
                className="flex-1"
                disabled={save.isPending}
                onClick={() => {
                  setTried(true);
                  if (!nameError) save.mutate();
                }}
              >
                {save.isPending ? <Spinner className="h-4 w-4" /> : null}
                {role ? "Save role" : "Create role"}
              </Button>
            </div>
          )
        }
      >
        <div className="flex flex-col gap-4">
          {locked ? (
            <p className="rounded-[8px] bg-tint p-3 text-sm">
              Super Admins can do everything, including managing staff and roles.
              This role can&apos;t be changed.
            </p>
          ) : (
            <>
              <Field label="Role name" error={tried ? nameError : undefined}>
                <input
                  className={FIELD}
                  value={name}
                  maxLength={50}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <Field label="Description (optional)">
                <input
                  className={FIELD}
                  value={description}
                  maxLength={300}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Field>
            </>
          )}

          <p className="text-sm font-bold">
            Permissions
            {locked ? null : (
              <span className="ml-2 font-normal text-muted">
                {chosen.length} chosen
              </span>
            )}
          </p>
          {groups?.map((group) => {
            const keys = group.permissions.map((p) => p.key);
            const all = keys.every((k) => chosen.includes(k));
            return (
              <fieldset
                key={group.group}
                disabled={locked}
                className="rounded-card border border-card-border bg-surface"
              >
                <legend className="sr-only">{group.group}</legend>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 border-b border-card-border bg-tint px-3 text-sm font-bold">
                  <input
                    type="checkbox"
                    className={box}
                    checked={all}
                    ref={(node) => {
                      if (node) {
                        node.indeterminate =
                          !all && keys.some((k) => chosen.includes(k));
                      }
                    }}
                    onChange={() => toggle(keys, !all)}
                  />
                  {group.group}
                </label>
                {group.permissions.map((p) => (
                  <label
                    key={p.key}
                    className="flex min-h-[48px] cursor-pointer items-center gap-3 px-3 py-1 text-sm"
                  >
                    <input
                      type="checkbox"
                      className={box}
                      checked={chosen.includes(p.key)}
                      onChange={(e) => toggle([p.key], e.target.checked)}
                    />
                    <span>
                      {p.label}
                      <span className="block text-[11px] text-muted">
                        {p.key}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>
            );
          })}
          {save.error ? (
            <p className="text-sm font-semibold" role="alert">
              {errorText(save.error)}
            </p>
          ) : null}
          {role && !locked && role.staffCount ? (
            <p className="text-xs text-muted">
              Changes apply at once to the {role.staffCount} staff with this role.
            </p>
          ) : null}
        </div>
      </SidePanel>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate()}
        title="Delete this role?"
        description={
          role?.staffCount
            ? `${role.staffCount} staff have this role. Move them to another role first.`
            : `“${role?.name}” will be removed.`
        }
        confirmLabel="Delete role"
        busy={remove.isPending}
      />
    </>
  );
}

export default function AdminRolesPage() {
  const roles = useRoles();
  const [editing, setEditing] = useState<Editing>(null);
  const close = useCallback(() => setEditing(null), []);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Roles and permissions"
        description="A role is a set of permissions. Each staff member has one role."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="h-4 w-4" aria-hidden />
            New role
          </Button>
        }
      />
      <DataTable
        title="Roles"
        total={roles.data?.length}
        list={singlePage(roles)}
        rowKey={(r) => r.id}
        onRowClick={setEditing}
        actions={(r) => [
          {
            label: r.isSystem ? "View permissions" : "Edit",
            onSelect: () => setEditing(r),
          },
        ]}
        columns={[
          {
            header: "Role",
            cell: (r) => (
              <span className="block min-w-[200px]">
                <span className="flex items-center gap-2 font-bold">
                  {r.name}
                  {r.isSystem ? (
                    <StatusBadge status="SYSTEM" label="Fixed" tone="strong" />
                  ) : null}
                </span>
                <span className="block text-xs text-muted">
                  {r.description}
                </span>
              </span>
            ),
          },
          {
            header: "Permissions",
            cell: (r) => (r.isSystem ? "All" : r.permissions.length),
          },
          { header: "Staff", cell: (r) => r.staffCount },
          {
            header: "Updated",
            cell: (r) => (
              <span className="whitespace-nowrap">
                {shortDate(r.updatedAt)}
              </span>
            ),
          },
        ]}
      />
      <RolePanel editing={editing} onClose={close} />
    </div>
  );
}
