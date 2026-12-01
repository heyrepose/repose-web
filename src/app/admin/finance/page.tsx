"use client";

import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadError, PageLoader } from "@/components/ui/loading";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { PageHeader } from "@/components/admin/ui";
import { uaeDate, useAdmin } from "@/lib/admin";
import { apiFetch } from "@/lib/api-client";
import { cn, formatAed } from "@/lib/utils";

type Summary = {
  orders: number;
  salesAed: string;
  commissionEarnedAed: string;
  commissionPendingAed: string;
  sellerProceedsAed: string;
  refundedOrders: number;
  refundedAed: string;
  days: Array<{
    date: string;
    orders: number;
    salesAed: string;
    commissionEarnedAed: string;
  }>;
  truncated: boolean;
  withdrawals: { count: number; amountAed: string };
  withdrawalsPending: { count: number; amountAed: string };
  owedToSellersAed: string;
};

type ExportFile = { filename: string; csv: string; truncated: boolean };

function preset(days: number | "month") {
  const to = uaeDate(new Date());
  if (days === "month") return { from: `${to.slice(0, 8)}01`, to };
  return {
    from: uaeDate(new Date(Date.now() - (days - 1) * 86_400_000)),
    to,
  };
}

const PRESETS = [
  { label: "Last 7 days", value: 7 },
  { label: "This month", value: "month" },
  { label: "Last 30 days", value: 30 },
  { label: "Last 90 days", value: 90 },
] as const;

function save(file: ExportFile) {
  // The byte order mark makes Excel read Arabic and accented names correctly.
  const url = URL.createObjectURL(
    new Blob(["﻿", file.csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = file.filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function AdminFinancePage() {
  const { can } = useAdmin();
  const { toast } = useToast();
  const [range, setRange] = useState(() => preset(30));
  const [exporting, setExporting] = useState(false);
  const valid = Boolean(range.from && range.to && range.from <= range.to);
  const query = `from=${range.from}&to=${range.to}`;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["admin-finance", range.from, range.to],
    queryFn: () => apiFetch<Summary>(`/admin/finance/summary?${query}`),
    enabled: valid,
  });

  async function download() {
    setExporting(true);
    try {
      const file = await apiFetch<ExportFile>(`/admin/finance/export?${query}`);
      save(file);
      if (file.truncated) {
        toast("The file was cut short. Choose a shorter period.", "error");
      }
    } catch (e) {
      toast("Could not export the report", "error", e);
    } finally {
      setExporting(false);
    }
  }

  const input =
    "min-h-[44px] rounded-card border border-card-border bg-surface px-3 text-sm";

  const cards = data
    ? [
        {
          label: "Sales",
          value: formatAed(data.salesAed),
          note: `${data.orders} paid ${data.orders === 1 ? "order" : "orders"}`,
        },
        {
          label: "Commission earned",
          value: formatAed(data.commissionEarnedAed),
          note: "From completed orders",
        },
        {
          label: "Commission pending",
          value: formatAed(data.commissionPendingAed),
          note: "Orders not yet completed",
        },
        {
          label: "Seller proceeds",
          value: formatAed(data.sellerProceedsAed),
          note: "From completed orders",
        },
        {
          label: "Refunded",
          value: formatAed(data.refundedAed),
          note: `${data.refundedOrders} ${data.refundedOrders === 1 ? "order" : "orders"}`,
        },
        {
          label: "Withdrawn by sellers",
          value: formatAed(data.withdrawals.amountAed),
          note: data.withdrawalsPending.count
            ? `${formatAed(data.withdrawalsPending.amountAed)} being confirmed`
            : `${data.withdrawals.count} withdrawals`,
        },
        {
          label: "Owed to sellers now",
          value: formatAed(data.owedToSellersAed),
          note: "Wallet balances, any period",
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Sales and commission"
        description="Orders are counted on the day they were paid (UAE time)."
        actions={
          can("finance:export") ? (
            <Button
              size="sm"
              disabled={!data || exporting || !valid}
              onClick={download}
            >
              {exporting ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <Download className="h-4 w-4" aria-hidden />
              )}
              Download CSV
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col gap-3">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {PRESETS.map((p) => {
            const value = preset(p.value);
            const active = value.from === range.from && value.to === range.to;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => setRange(value)}
                className={cn(
                  "min-h-[44px] shrink-0 rounded-pill border px-4 text-xs font-bold",
                  active
                    ? "border-primary bg-primary text-surface"
                    : "border-card-border bg-surface text-muted",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            From
            <input
              type="date"
              value={range.from}
              max={range.to}
              onChange={(e) =>
                setRange((r) => ({ ...r, from: e.target.value }))
              }
              className={input}
            />
          </label>
          <label className="flex items-center gap-2">
            To
            <input
              type="date"
              value={range.to}
              min={range.from}
              onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))}
              className={input}
            />
          </label>
        </div>
      </div>

      {!valid ? (
        <p className="text-sm font-semibold" role="alert">
          Choose a start date on or before the end date.
        </p>
      ) : isLoading ? (
        <PageLoader />
      ) : error || !data ? (
        <LoadError
          message="Could not load the report. A period can be at most a year."
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cards.map((card) => (
              <div
                key={card.label}
                className="rounded-card border border-card-border bg-surface p-4 shadow-card"
              >
                <p className="text-xs font-semibold text-muted">{card.label}</p>
                <p className="mt-2 break-words text-lg font-bold tabular-nums text-primary">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-muted">{card.note}</p>
              </div>
            ))}
          </div>

          <section className="overflow-x-auto rounded-card border border-card-border bg-surface">
            <table className="w-full text-left text-sm tabular-nums">
              <caption className="px-4 py-3 text-left text-sm font-bold">
                By day
              </caption>
              <thead>
                <tr className="border-y border-card-border">
                  {["Date", "Orders", "Sales", "Commission earned"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.days.map((day) => (
                  <tr key={day.date} className="border-b border-card-border">
                    <td className="whitespace-nowrap px-4 py-2">{day.date}</td>
                    <td className="px-4 py-2">{day.orders}</td>
                    <td className="whitespace-nowrap px-4 py-2">
                      {formatAed(day.salesAed)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2">
                      {formatAed(day.commissionEarnedAed)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.days.length ? (
              <p className="px-4 py-6 text-center text-sm text-muted">
                No sales in this period.
              </p>
            ) : null}
          </section>
        </>
      )}
    </div>
  );
}
