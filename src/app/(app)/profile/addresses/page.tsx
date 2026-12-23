"use client";

import { AddressCardsSkeleton } from "@/components/ui/page-skeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Briefcase, Home, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface Address {
  id: string;
  label?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  emirate: string;
  phone?: string | null;
  isDefault: boolean;
}

type FormState = {
  label: string;
  line1: string;
  line2: string;
  city: string;
  emirate: string;
  phone: string;
  isDefault: boolean;
};

const emptyForm: FormState = {
  label: "Home",
  line1: "",
  line2: "",
  city: "Dubai",
  emirate: "Dubai",
  phone: "",
  isDefault: true,
};

export default function AddressesPage() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => apiFetch<Address[]>("/addresses"),
  });

  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const create = useMutation({
    mutationFn: () =>
      apiFetch<Address>("/addresses", {
        method: "POST",
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["addresses"] });
      setForm(emptyForm);
      setFormOpen(false);
      toast("Address saved", "success");
    },
    onError: (e) =>
      toast("Could not save address", "error", e),
  });

  const update = useMutation({
    mutationFn: () =>
      apiFetch<Address>(`/addresses/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["addresses"] });
      setEditingId(null);
      setForm(emptyForm);
      setFormOpen(false);
      toast("Address updated", "success");
    },
    onError: (e) =>
      toast("Could not update address", "error", e),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/addresses/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["addresses"] });
      setRemoveId(null);
      toast("Address removed", "success");
    },
    onError: (e) =>
      toast("Could not remove address", "error", e),
  });

  const setDefault = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/addresses/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isDefault: true }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["addresses"] });
      toast("Default address updated", "success");
    },
    onError: (e) =>
      toast("Could not set default", "error", e),
  });

  function startEdit(a: Address) {
    setEditingId(a.id);
    setForm({
      label: a.label ?? "Home",
      line1: a.line1,
      line2: a.line2 ?? "",
      city: a.city,
      emirate: a.emirate,
      phone: a.phone ?? "",
      isDefault: a.isDefault,
    });
  }

  function openAdd() {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  const saving = create.isPending || update.isPending;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Addresses"
        subtitle="Where your orders are delivered."
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add address
          </Button>
        }
      />

      {isLoading ? (
        <AddressCardsSkeleton />
      ) : addresses.length === 0 ? (
        <EmptyState
          title="No addresses yet"
          description="Add a delivery address so checkout is one tap."
          icon={<MapPin className="h-6 w-6" />}
          action={<Button onClick={openAdd}>Add address</Button>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map((a) => (
            <li
              key={a.id}
              className={cn(
                "flex flex-col rounded-[20px] p-5 transition-colors",
                a.isDefault
                  ? "bg-tint ring-[1.5px] ring-primary"
                  : "bg-bg hover:bg-[#f3efe6]",
              )}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
                  {/^work|office/i.test(a.label ?? "") ? (
                    <Briefcase className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  ) : (
                    <Home className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-base font-semibold">
                    {a.label || "Address"}
                    {a.isDefault ? (
                      <span className="rounded-pill bg-primary px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-surface">
                        Default
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#5f594d]">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}
                    <br />
                    {a.city}, {a.emirate}
                    {a.phone ? (
                      <>
                        <br />
                        {a.phone}
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="-mr-2 -mt-1 flex shrink-0 items-center">
                  <button
                    type="button"
                    aria-label={`Edit ${a.label || "address"}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-primary transition-colors hover:bg-surface"
                    onClick={() => {
                      startEdit(a);
                      setFormOpen(true);
                    }}
                  >
                    <Pencil className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${a.label || "address"}`}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface hover:text-red-600"
                    onClick={() => setRemoveId(a.id)}
                  >
                    <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
              {!a.isDefault ? (
                <button
                  type="button"
                  className="mt-4 self-start rounded-pill bg-surface px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-surface"
                  disabled={setDefault.isPending}
                  onClick={() => setDefault.mutate(a.id)}
                >
                  Set as default
                </button>
              ) : null}
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={openAdd}
              className="flex h-full min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-[#264a2e55] text-sm font-semibold text-primary transition-colors hover:bg-bg"
            >
              <Plus className="h-5 w-5" />
              Add another address
            </button>
          </li>
        </ul>
      )}

      <Sheet
        open={formOpen}
        onClose={closeForm}
        title={editingId ? "Edit address" : "Add address"}
        footer={
          <Button
            type="submit"
            form="address-form"
            className="w-full"
            disabled={saving}
          >
            {saving ? "Saving…" : editingId ? "Update address" : "Save address"}
          </Button>
        }
      >
        <form
          id="address-form"
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (editingId) update.mutate();
            else create.mutate();
          }}
        >
          <Input
            label="Label"
            placeholder="Home, Work…"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
          <Input
            required
            label="Address line 1"
            value={form.line1}
            onChange={(e) => setForm({ ...form, line1: e.target.value })}
          />
          <Input
            label="Address line 2"
            value={form.line2}
            onChange={(e) => setForm({ ...form, line2: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              required
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
            <Input
              required
              label="Emirate"
              value={form.emirate}
              onChange={(e) => setForm({ ...form, emirate: e.target.value })}
            />
          </div>
          <Input
            label="Phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <label className="flex min-h-[44px] items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#264a2e]"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
            />
            Use as my default address
          </label>
        </form>
      </Sheet>

      <ConfirmDialog
        open={Boolean(removeId)}
        onClose={() => setRemoveId(null)}
        onConfirm={() => {
          if (removeId) remove.mutate(removeId);
        }}
        title="Remove address?"
        description="This delivery address will be deleted. Orders already placed keep their shipping snapshot."
        confirmLabel="Remove"
        destructive
        busy={remove.isPending}
      />
    </div>
  );
}
