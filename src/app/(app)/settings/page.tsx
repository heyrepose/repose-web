"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ChevronRight, Bell, Shield, User, Users, Wallet } from "lucide-react";
import { apiFetch, signOut } from "@/lib/api-client";
import { useAuth } from "@/lib/hooks";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PanelHeader } from "@/components/profile/panel-header";
import { cn } from "@/lib/utils";

type Me = {
  id: string;
  fullName?: string;
  notifyOrderUpdates?: boolean;
  notifyMessages?: boolean;
  notifyMarketing?: boolean;
};

const items = [
  {
    href: "/profile?tab=edit",
    label: "Edit profile",
    hint: "Name, bio and photo",
    icon: User,
  },
  {
    href: "/notifications",
    label: "Notifications inbox",
    hint: "Order and message alerts",
    icon: Bell,
  },
  {
    href: "/profile?tab=wallet",
    label: "Wallet & payouts",
    hint: "Earnings and withdrawals",
    icon: Wallet,
  },
  {
    href: "/settings/people",
    label: "Following & saved searches",
    hint: "Sellers you follow, blocked people and search alerts",
    icon: Users,
  },
  {
    href: "/settings/security",
    label: "Security & account",
    hint: "Password and sign-in",
    icon: Shield,
  },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const { data: me } = useQuery({
    queryKey: ["users", "me"],
    queryFn: () => apiFetch<Me>("/users/me"),
  });

  const [prefs, setPrefs] = useState({
    notifyOrderUpdates: true,
    notifyMessages: true,
    notifyMarketing: true,
  });

  useEffect(() => {
    if (!me) return;
    setPrefs({
      notifyOrderUpdates: me.notifyOrderUpdates ?? true,
      notifyMessages: me.notifyMessages ?? true,
      notifyMarketing: me.notifyMarketing ?? true,
    });
  }, [me]);

  const save = useMutation({
    mutationFn: () =>
      apiFetch("/users/me", {
        method: "PATCH",
        body: JSON.stringify(prefs),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["users", "me"] });
      toast("Preferences saved", "success");
    },
    onError: (e) =>
      toast("Could not save", "error", e),
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PanelHeader
        eyebrow="Account"
        title="Settings"
        subtitle={`Signed in as ${user?.fullName ?? user?.phone ?? user?.email ?? "you"}.`}
      />

      <nav className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center gap-4 rounded-[18px] bg-bg p-4 transition-colors hover:bg-accent-soft/70"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary transition-colors group-hover:bg-primary group-hover:text-surface">
              <item.icon className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">
                {item.label}
              </span>
              <span className="block truncate text-sm text-muted">
                {item.hint}
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
          </Link>
        ))}
      </nav>

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          Notification preferences
        </h2>
        <p className="mt-1 text-sm text-muted">
          Choose what reaches your inbox.
        </p>
        <ul className="stagger mt-2 divide-y divide-card-border">
          {(
            [
              ["notifyOrderUpdates", "Order updates", "Payments, shipping and delivery"],
              ["notifyMessages", "Messages", "When a buyer or seller writes to you"],
              ["notifyMarketing", "Tips & marketing", "Occasional news and selling tips"],
            ] as const
          ).map(([key, label, hint]) => (
            <li
              key={key}
              className="flex items-center justify-between gap-4 py-4"
            >
              <span>
                <span className="block text-[15px] font-medium">{label}</span>
                <span className="block text-sm text-muted">{hint}</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[key]}
                aria-label={label}
                onClick={() => setPrefs((p) => ({ ...p, [key]: !p[key] }))}
                className={cn(
                  "relative h-7 w-12 shrink-0 rounded-full transition-colors",
                  prefs[key] ? "bg-primary" : "bg-[#d9d3c7]",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all",
                    prefs[key] ? "left-[22px]" : "left-0.5",
                  )}
                />
              </button>
            </li>
          ))}
        </ul>
        <Button
          className="mt-4 w-full sm:w-auto sm:px-10"
          disabled={save.isPending}
          onClick={() => save.mutate()}
        >
          {save.isPending ? "Saving…" : "Save preferences"}
        </Button>
      </section>

      <div className="flex flex-col gap-3 border-t border-card-border pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          Browse stays open without an account. Save, message and checkout need
          sign-in.
        </p>
        <Button
          variant="outline"
          className="shrink-0"
          onClick={() => setLogoutOpen(true)}
        >
          Log out
        </Button>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={async () => {
          await signOut();
          toast("Signed out", "default");
          window.location.href = "/";
        }}
        title="Log out?"
        description="You’ll need to sign in again to save items, message sellers, or checkout."
        confirmLabel="Log out"
        destructive
      />
    </div>
  );
}
