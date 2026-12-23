"use client";

import { WalletSkeleton } from "@/components/ui/page-skeletons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Wallet as WalletIcon,
} from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { cn, formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { PanelHeader } from "@/components/profile/panel-header";

type Wallet = {
  balanceAed: string;
  pendingAed?: string;
  onboardingComplete: boolean;
  ledger: Array<{
    type: string;
    status?: "PENDING" | "COMPLETED" | "FAILED";
    amountAed: string;
    referenceOrderId?: string;
    createdAt: string;
  }>;
};

export default function WalletPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [withdrawOpen, setWithdrawOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => apiFetch<Wallet>("/wallet"),
  });

  const onboard = useMutation({
    mutationFn: () =>
      apiFetch<{ onboardingUrl: string }>("/wallet/onboard", {
        method: "POST",
      }),
    onSuccess: (res) => {
      toast("Redirecting to Stripe…", "default");
      window.location.href = res.onboardingUrl;
    },
    onError: (e) =>
      toast("Onboarding failed", "error", e),
  });

  const withdraw = useMutation({
    mutationFn: () =>
      apiFetch<{ status: "PROCESSING" | "PENDING" }>("/wallet/withdraw", {
        method: "POST",
        body: JSON.stringify({ amountAed: amount }),
      }),
    onSuccess: (result) => {
      setWithdrawOpen(false);
      setAmount("");
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      toast(
        result.status === "PENDING"
          ? "Withdrawal is being confirmed. Check back shortly."
          : "Withdrawal submitted",
        "success",
      );
    },
    onError: (e) => {
      setWithdrawOpen(false);
      // A refused withdrawal puts the money back.
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      toast("Withdrawal failed", "error", e);
    },
  });

  if (isLoading) {
    return <WalletSkeleton />;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PanelHeader
        eyebrow="Selling"
        title="Wallet"
        subtitle="Your earnings and withdrawals."
      />

      <div className="relative overflow-hidden rounded-[22px] bg-primary px-6 py-7 text-surface sm:px-8">
        <span
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/[0.06]"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-20 right-24 h-44 w-44 rounded-full bg-white/[0.05]"
        />
        <div className="relative">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-soft">
            Available balance
          </p>
          <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
            {formatAed(data?.balanceAed ?? "0")}
          </p>
          {data?.pendingAed ? (
            <p className="mt-2 inline-flex rounded-pill bg-white/10 px-3 py-1 text-xs font-medium text-accent-soft">
              Pending · {formatAed(data.pendingAed)}
            </p>
          ) : null}
        </div>
      </div>

      {!data?.onboardingComplete ? (
        <div className="flex flex-col gap-4 rounded-[18px] bg-bg p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface text-primary">
              <Landmark className="h-5 w-5" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-[15px] font-semibold">Set up payouts</p>
              <p className="mt-0.5 text-sm text-muted">
                Connect Stripe to withdraw your earnings.
              </p>
            </div>
          </div>
          <Button
            className="shrink-0"
            disabled={onboard.isPending}
            onClick={() => onboard.mutate()}
          >
            Continue onboarding
          </Button>
        </div>
      ) : (
        <div className="rounded-[18px] bg-bg p-5">
          <p className="text-[15px] font-semibold">Withdraw</p>
          <p className="mt-0.5 text-sm text-muted">
            Send money to your connected payout account.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Amount (AED)"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <Button
              className="sm:min-w-[160px]"
              disabled={withdraw.isPending || !amount}
              onClick={() => setWithdrawOpen(true)}
            >
              Withdraw
            </Button>
          </div>
        </div>
      )}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-muted">
          Activity
        </h2>
        {(data?.ledger ?? []).length === 0 ? (
          <EmptyState
            title="No transactions"
            description="Sale credits and withdrawals will appear here."
            icon={<WalletIcon className="h-6 w-6" />}
          />
        ) : (
          <ul className="divide-y divide-card-border">
            {data!.ledger.map((row, i) => {
              const out = /withdraw|payout|debit/i.test(row.type);
              const Icon = out ? ArrowUpRight : ArrowDownLeft;
              return (
                <li key={i} className="flex items-center gap-4 py-3.5">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                      out
                        ? "bg-bg text-text"
                        : "bg-accent-soft text-primary",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium capitalize">
                      {row.type.replaceAll("_", " ").toLowerCase()}
                      {row.status && row.status !== "COMPLETED" ? (
                        <span className="rounded-pill bg-[#fdf1d8] px-2 py-0.5 text-[10px] font-semibold normal-case text-[#7a5410]">
                          {row.status === "PENDING"
                            ? "Being confirmed"
                            : "Failed, returned"}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-muted">
                      {new Date(row.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold tabular-nums",
                      out ? "text-text" : "text-primary",
                    )}
                  >
                    {out ? "− " : "+ "}
                    {formatAed(String(Math.abs(Number(row.amountAed))))}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        onConfirm={() => withdraw.mutate()}
        title="Withdraw funds?"
        description={`Submit a withdrawal of ${formatAed(amount || "0")} to your connected payout account.`}
        confirmLabel="Withdraw"
        busy={withdraw.isPending}
      />
    </div>
  );
}
