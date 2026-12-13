import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Delivery", "Payment", "Confirmation"] as const;

/** Progress indicator across the buying flow; `current` is zero-based. */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-3">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className="flex items-center gap-2 sm:gap-3"
          >
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "h-0.5 w-8 rounded-full sm:w-20",
                  i <= current ? "bg-primary" : "bg-card-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                done || active
                  ? "bg-primary text-surface"
                  : "border border-card-border bg-surface text-muted",
              )}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span
              className={cn(
                "text-xs font-semibold sm:text-sm",
                active ? "text-text" : done ? "hidden text-primary sm:inline" : "hidden text-muted sm:inline",
              )}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
