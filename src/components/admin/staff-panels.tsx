"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  Card,
  Facts,
  Field,
  FIELD,
  SidePanel,
  StatusBadge,
} from "@/components/admin/ui";
import { Avatar } from "@/components/chat/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { LoadError, PageLoader } from "@/components/ui/loading";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { dateTime, describeActivity, shortDate, useAdmin } from "@/lib/admin";
import { ApiError, apiFetch } from "@/lib/api-client";
import { copyText } from "@/lib/copy-text";

export type StaffRole = {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
  staffCount: number;
  updatedAt: string;
};

export type StaffRow = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  status: "ACTIVE" | "DEACTIVATED";
  role: { id: string; name: string; isSystem: boolean };
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
};

type StaffDetail = StaffRow & {
  permissions: string[];
  recentActivity: Array<{
    id: string;
    action: string;
    details: Record<string, unknown> | null;
    createdAt: string;
  }>;
};

type PermissionGroup = {
  group: string;
  permissions: ReadonlyArray<{ key: string; label: string }>;
};

export function useRoles() {
  return useQuery({
    queryKey: ["admin-roles"],
    queryFn: () => apiFetch<StaffRole[]>("/admin/roles"),
  });
}

export function usePermissionGroups() {
  return useQuery({
    queryKey: ["admin-permissions"],
    queryFn: () => apiFetch<PermissionGroup[]>("/admin/permissions"),
    staleTime: 10 * 60_000,
  });
}

function useRefreshStaff() {
  const queryClient = useQueryClient();
  return () => {
    for (const key of ["admin-staff", "admin-staff-detail", "admin-roles"]) {
      void queryClient.invalidateQueries({ queryKey: [key] });
    }
  };
}

const errorText = (e: unknown) =>
  e instanceof ApiError ? e.message : "Something went wrong. Try again.";

/** Shown once, right after it is made: the server keeps only its hash. */
export function TemporaryPassword({
  value,
  onClose,
}: {
  value: { name: string; email: string; password: string } | null;
  onClose: () => void;
}) {
  const { toast } = useToast();
  return (
    <Dialog
      open={Boolean(value)}
      // Closed only by the button, so it isn't lost by a stray click.
      onClose={() => undefined}
      hideHeader
      labelledBy="temporary-password"
      footer={
        <Button className="w-full" onClick={onClose}>
          I have passed it on
        </Button>
      }
    >
      {value ? (
        <>
          <h2 id="temporary-password" className="mb-3 text-lg font-semibold">
            Temporary password
          </h2>
          <p className="text-sm text-muted">
            Give this to {value.name} ({value.email}) privately. It is shown only
            now, and they must change it when they first sign in.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-[8px] border border-primary bg-tint p-3">
            <code className="min-w-0 flex-1 break-all text-base font-bold">
              {value.password}
            </code>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                void copyText(value.password).then((ok) =>
                  toast(
                    ok ? "Copied" : "Could not copy",
                    ok ? "success" : "error",
                  ),
                )
              }
            >
              <Copy className="h-4 w-4" aria-hidden />
              Copy
            </Button>
          </div>
        </>
      ) : null}
    </Dialog>
  );
}

type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  roleId: string;
};

function validate(values: FormValues, creating: boolean) {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  if (values.fullName.trim().length < 2) errors.fullName = "Enter their name.";
  if (creating && !/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid work email.";
  }
  if (!values.roleId) errors.roleId = "Choose a role.";
  return errors;
}

function StaffFields({
  values,
  onChange,
  errors,
  creating,
  lockRole,
}: {
  values: FormValues;
  onChange: (values: FormValues) => void;
  errors: Partial<Record<keyof FormValues, string>>;
  creating: boolean;
  lockRole?: boolean;
}) {
  const { data: roles } = useRoles();
  const role = roles?.find((r) => r.id === values.roleId);
  const set = (key: keyof FormValues, value: string) =>
    onChange({ ...values, [key]: value });

  return (
    <>
      <Field label="Full name" error={errors.fullName}>
        <input
          className={FIELD}
          value={values.fullName}
          maxLength={80}
          onChange={(e) => set("fullName", e.target.value)}
        />
      </Field>
      {creating ? (
        <Field label="Work email" error={errors.email}>
          <input
            type="email"
            className={FIELD}
            value={values.email}
            maxLength={254}
            autoComplete="off"
            onChange={(e) => set("email", e.target.value)}
          />
        </Field>
      ) : null}
      <Field label="Phone (optional)">
        <input
          type="tel"
          className={FIELD}
          value={values.phone}
          maxLength={20}
          onChange={(e) => set("phone", e.target.value)}
        />
      </Field>
      <Field
        label="Role"
        error={errors.roleId}
        hint={
          lockRole
            ? "Another Super Admin has to change your role."
            : (role?.description ?? undefined)
        }
      >
        <select
          className={FIELD}
          value={values.roleId}
          disabled={lockRole}
          onChange={(e) => set("roleId", e.target.value)}
        >
          <option value="">Choose a role</option>
          {roles?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </Field>
    </>
  );
}

const EMPTY: FormValues = { fullName: "", email: "", phone: "", roleId: "" };

export function AddStaffPanel({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (value: {
    name: string;
    email: string;
    password: string;
  }) => void;
}) {
  const refresh = useRefreshStaff();
  const [values, setValues] = useState(EMPTY);
  const [tried, setTried] = useState(false);
  const errors = validate(values, true);

  const create = useMutation({
    mutationFn: () =>
      apiFetch<StaffRow & { temporaryPassword: string }>("/admin/staff", {
        method: "POST",
        body: JSON.stringify({
          ...values,
          phone: values.phone.trim() || undefined,
        }),
      }),
    onSuccess: (staff) => {
      refresh();
      setValues(EMPTY);
      setTried(false);
      onClose();
      onCreated({
        name: staff.fullName,
        email: staff.email,
        password: staff.temporaryPassword,
      });
    },
  });

  function submit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!Object.keys(errors).length) create.mutate();
  }

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="Add staff member"
      footer={
        <Button
          type="submit"
          form="add-staff"
          className="w-full"
          disabled={create.isPending}
        >
          {create.isPending ? <Spinner className="h-4 w-4" /> : null}
          Create account
        </Button>
      }
    >
      <form
        id="add-staff"
        onSubmit={submit}
        noValidate
        className="flex flex-col gap-4"
      >
        <StaffFields
          values={values}
          onChange={setValues}
          errors={tried ? errors : {}}
          creating
        />
        {create.error ? (
          <p className="text-sm font-semibold" role="alert">
            {errorText(create.error)}
          </p>
        ) : null}
        <p className="rounded-[8px] bg-tint p-3 text-xs">
          A temporary password is created for you to pass on.
        </p>
      </form>
    </SidePanel>
  );
}

type Action = "deactivate" | "activate" | "reset" | "logout";

const CONFIRM: Record<
  Action,
  { title: string; description: string; label: string }
> = {
  deactivate: {
    title: "Deactivate this account?",
    description: "They are signed out at once and can't sign in.",
    label: "Deactivate",
  },
  activate: {
    title: "Reactivate this account?",
    description: "They can sign in again with their password.",
    label: "Reactivate",
  },
  reset: {
    title: "Reset their password?",
    description:
      "The current password stops working and they are signed out. You'll get a temporary one.",
    label: "Reset password",
  },
  logout: {
    title: "Sign them out everywhere?",
    description: "They will need to sign in again.",
    label: "Sign out",
  },
};

export function StaffPanel({
  staffId,
  onClose,
  onPassword,
}: {
  staffId: string | null;
  onClose: () => void;
  onPassword: (value: {
    name: string;
    email: string;
    password: string;
  }) => void;
}) {
  const me = useAdmin();
  const { toast } = useToast();
  const refresh = useRefreshStaff();
  const [editing, setEditing] = useState<FormValues | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const { data: groups } = usePermissionGroups();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-staff-detail", staffId],
    queryFn: () => apiFetch<StaffDetail>(`/admin/staff/${staffId}`),
    enabled: Boolean(staffId),
  });
  const self = data?.id === me.id;

  const save = useMutation({
    mutationFn: (values: FormValues) =>
      apiFetch(`/admin/staff/${staffId}`, {
        method: "PATCH",
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          phone: values.phone.trim(),
          ...(self ? {} : { roleId: values.roleId }),
        }),
      }),
    onSuccess: () => {
      setEditing(null);
      refresh();
      toast("Saved", "success");
    },
    onError: (e) => toast(errorText(e), "error"),
  });

  const run = useMutation({
    mutationFn: (what: Action) => {
      const base = `/admin/staff/${staffId}`;
      if (what === "reset") {
        return apiFetch<{ temporaryPassword: string }>(
          `${base}/reset-password`,
          { method: "POST" },
        );
      }
      if (what === "logout") {
        return apiFetch(`${base}/logout`, { method: "POST" });
      }
      return apiFetch(`${base}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: what === "activate" ? "ACTIVE" : "DEACTIVATED",
        }),
      });
    },
    onSuccess: (result, what) => {
      setAction(null);
      refresh();
      if (what === "reset" && data) {
        onClose();
        onPassword({
          name: data.fullName,
          email: data.email,
          password: (result as { temporaryPassword: string }).temporaryPassword,
        });
      } else {
        toast("Done", "success");
      }
    },
    onError: (e) => {
      setAction(null);
      toast(errorText(e), "error");
    },
  });

  const held = new Set(data?.permissions);
  const errors = editing ? validate(editing, false) : {};

  return (
    <>
      <SidePanel
        open={Boolean(staffId) && !action}
        onClose={onClose}
        title={editing ? "Edit staff member" : "Staff member"}
        footer={
          !data ? undefined : editing ? (
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1"
                disabled={save.isPending || Boolean(Object.keys(errors).length)}
                onClick={() => save.mutate(editing)}
              >
                {save.isPending ? <Spinner className="h-4 w-4" /> : null}
                Save
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() =>
                  setEditing({
                    fullName: data.fullName,
                    email: data.email,
                    phone: data.phone ?? "",
                    roleId: data.role.id,
                  })
                }
              >
                Edit
              </Button>
              {self ? null : (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAction("reset")}
                  >
                    Reset password
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAction("logout")}
                  >
                    Sign out
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setAction(
                        data.status === "ACTIVE" ? "deactivate" : "activate",
                      )
                    }
                  >
                    {data.status === "ACTIVE" ? "Deactivate" : "Reactivate"}
                  </Button>
                </>
              )}
            </div>
          )
        }
      >
        {isLoading ? (
          <PageLoader />
        ) : error || !data ? (
          <LoadError
            message="Could not load this staff member."
            onRetry={() => void refetch()}
          />
        ) : editing ? (
          <div className="flex flex-col gap-4">
            <StaffFields
              values={editing}
              onChange={setEditing}
              errors={errors}
              creating={false}
              lockRole={self}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-card border border-card-border bg-surface p-3">
              <Avatar name={data.fullName} size={56} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold">
                  {data.fullName}
                  {self ? " (you)" : ""}
                </p>
                <p className="truncate text-sm text-muted">{data.email}</p>
              </div>
              <StatusBadge status={data.status} />
            </div>
            <Card title="Account">
              <Facts
                rows={[
                  ["Role", data.role.name],
                  ["Phone", data.phone],
                  [
                    "Last sign in",
                    data.lastLoginAt ? dateTime(data.lastLoginAt) : "Never",
                  ],
                  ["Added", shortDate(data.createdAt)],
                  [
                    "Password",
                    data.mustChangePassword ? "Temporary" : "Set by them",
                  ],
                ]}
              />
            </Card>
            <Card title="What they can do">
              {data.role.isSystem ? (
                <p className="text-sm">
                  Everything, including managing staff and roles.
                </p>
              ) : held.size ? (
                <ul className="list-disc space-y-1 pl-5 text-sm">
                  {groups
                    ?.flatMap((g) => g.permissions)
                    .filter((p) => held.has(p.key))
                    .map((p) => (
                      <li key={p.key}>{p.label}</li>
                    ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">
                  This role has no permissions yet.
                </p>
              )}
            </Card>
            <Card title="Recent activity">
              {data.recentActivity.length ? (
                <ul className="flex flex-col gap-2 text-sm">
                  {data.recentActivity.map((entry) => (
                    <li key={entry.id}>
                      {describeActivity(entry)}
                      <span className="block text-xs text-muted">
                        {dateTime(entry.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Nothing yet.</p>
              )}
            </Card>
          </div>
        )}
      </SidePanel>
      <ConfirmDialog
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={() => {
          if (action) run.mutate(action);
        }}
        title={action ? CONFIRM[action].title : ""}
        description={
          action ? `${data?.fullName}. ${CONFIRM[action].description}` : ""
        }
        confirmLabel={action ? CONFIRM[action].label : "Confirm"}
        busy={run.isPending}
      />
    </>
  );
}
