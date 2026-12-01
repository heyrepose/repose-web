"use client";

import { useCallback, useState } from "react";
import { Ruler } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type Chart = { title: string; columns: string[]; rows: string[][] };

/** Typical international conversions. Brands vary, and the dialog says so. */
const WOMEN: Chart = {
  title: "Women's clothing",
  columns: ["Size", "UK", "EU", "US", "Bust (cm)", "Waist (cm)"],
  rows: [
    ["XS", "6", "34", "2", "80–83", "62–65"],
    ["S", "8–10", "36–38", "4–6", "84–91", "66–73"],
    ["M", "12", "40", "8", "92–96", "74–78"],
    ["L", "14", "42", "10", "97–102", "79–84"],
    ["XL", "16", "44", "12", "103–108", "85–90"],
  ],
};

const MEN: Chart = {
  title: "Men's clothing",
  columns: ["Size", "UK / US chest", "EU", "Chest (cm)", "Waist (cm)"],
  rows: [
    ["XS", "34", "44", "86–91", "71–76"],
    ["S", "36", "46", "91–96", "76–81"],
    ["M", "38–40", "48–50", "96–104", "81–89"],
    ["L", "42", "52", "104–109", "89–94"],
    ["XL", "44", "54", "109–114", "94–99"],
  ],
};

const SHOES: Chart = {
  title: "Shoes",
  columns: ["EU", "UK (women)", "UK (men)", "Foot length (cm)"],
  rows: [
    ["36", "3", "—", "22.5"],
    ["37", "4", "—", "23.5"],
    ["38", "5", "—", "24"],
    ["39", "6", "5.5", "25"],
    ["40", "6.5", "6.5", "25.5"],
    ["41", "7", "7", "26"],
    ["42", "8", "8", "27"],
    ["43", "—", "9", "27.5"],
    ["44", "—", "9.5", "28.5"],
    ["45", "—", "10.5", "29"],
  ],
};

/** Bags and accessories have no standard sizing, so they get no guide. */
const CHARTS: Record<string, Chart> = {
  women: WOMEN,
  men: MEN,
  shoes: SHOES,
};

type Props = { categorySlug?: string; size?: string | null };

export function SizeGuide({ categorySlug, size }: Props) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const chart = categorySlug ? CHARTS[categorySlug] : undefined;
  if (!chart) return null;

  const selected = size?.trim().toUpperCase();

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-semibold text-primary underline-offset-2 hover:underline"
      >
        <Ruler className="h-4 w-4" aria-hidden />
        Size guide
      </button>
      <Dialog
        open={open}
        onClose={close}
        title={`Size guide: ${chart.title}`}
        className="max-w-lg"
      >
        <div className="max-h-[55vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-card-border">
                {chart.columns.map((column) => (
                  <th key={column} scope="col" className="px-2 py-2 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.rows.map((row) => (
                <tr
                  key={row[0]}
                  className={cn(
                    "border-b border-card-border tabular-nums",
                    row[0] === selected && "bg-accent-soft font-semibold",
                  )}
                >
                  {row.map((cell, i) => (
                    <td key={i} className="px-2 py-2">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          A general guide only. Sizing differs between brands, so ask the seller
          for measurements if you are unsure.
        </p>
      </Dialog>
    </>
  );
}
