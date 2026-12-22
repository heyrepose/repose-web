"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { copyText } from "@/lib/copy-text";
import { cn } from "@/lib/utils";

export type DemoScenario = {
  id: string;
  label: string;
  note: string;
  /** Stripe test card number to enter on the payment page. */
  card: string;
};

export const DEMO_SCENARIOS: readonly DemoScenario[] = [
  {
    id: "success",
    label: "Payment succeeds",
    note: "Order is paid and moves to the next step.",
    card: "4242 4242 4242 4242",
  },
  {
    id: "declined",
    label: "Card is declined",
    note: "Stripe rejects the card. The order stays unpaid.",
    card: "4000 0000 0000 0002",
  },
  {
    id: "3ds",
    label: "3-D Secure check",
    note: "Stripe opens an authentication step. Approve it to succeed.",
    card: "4000 0025 0000 3155",
  },
  {
    id: "funds",
    label: "Insufficient funds",
    note: "Declined: not enough funds.",
    card: "4000 0000 0000 9995",
  },
  {
    id: "expired",
    label: "Expired card",
    note: "Declined: the card has expired.",
    card: "4000 0000 0000 0069",
  },
  {
    id: "cvc",
    label: "Incorrect CVC",
    note: "Declined: the security code is wrong.",
    card: "4000 0000 0000 0127",
  },
  {
    id: "error",
    label: "Processing error",
    note: "Declined: a processing error occurred.",
    card: "4000 0000 0000 0119",
  },
  {
    id: "instant",
    label: "Succeeds, funds available at once",
    note: "For testing seller payouts.",
    card: "4000 0000 0000 0077",
  },
];

/** Shown on demo deployments (DEMO_MODE=true) and in development only. */
export const isDemoCheckout =
  process.env.NODE_ENV === "development" || process.env.DEMO_MODE === "true";

type Props = {
  value: string;
  onChange: (scenario: DemoScenario) => void;
};

export function DemoScenarioPicker({ value, onChange }: Props) {
  const [copied, setCopied] = useState(false);
  if (!isDemoCheckout) return null;

  const selected = DEMO_SCENARIOS.find((s) => s.id === value) ?? DEMO_SCENARIOS[0];

  async function copy() {
    // If copying fails the number is still visible.
    if (!(await copyText(selected.card.replaceAll(" ", "")))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-card border border-dashed border-card-border bg-tint p-3 text-xs">
      <p className="font-semibold text-text">Test payment (no real money)</p>
      <p className="mt-1 text-muted">Choose what should happen when you pay:</p>
      <ul className="mt-2 flex flex-col gap-1" role="radiogroup" aria-label="Payment scenario">
        {DEMO_SCENARIOS.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              role="radio"
              aria-checked={s.id === selected.id}
              onClick={() => onChange(s)}
              className={cn(
                "flex min-h-[44px] w-full items-center gap-2 rounded-card border px-3 py-2 text-left",
                s.id === selected.id
                  ? "border-primary bg-surface text-primary"
                  : "border-transparent text-text",
              )}
            >
              <span
                className={cn(
                  "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                  s.id === selected.id ? "border-primary bg-primary text-white" : "border-card-border",
                )}
              >
                {s.id === selected.id ? <Check className="h-3 w-3" /> : null}
              </span>
              {s.label}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-3 rounded-card bg-surface p-3">
        <p className="text-text">{selected.note}</p>
          <>
            <p className="mt-1 text-muted">
              On the payment page, enter this card (any future expiry, any CVC, any postcode):
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="font-mono text-text">{selected.card}</span>
              <button
                type="button"
                onClick={() => void copy()}
                aria-label={`Copy ${selected.card}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-card border border-card-border bg-surface text-primary"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </>
      </div>
    </div>
  );
}
