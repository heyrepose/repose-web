import { Check, CreditCard, Home, PackageCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import { orderStatusLabel } from "./order-status";

const STEPS = [
  { status: "PENDING_PAYMENT", label: "Ordered", icon: CreditCard },
  { status: "PAID_HELD", label: "Paid", icon: Check },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  { status: "DELIVERED", label: "Delivered", icon: Home },
  { status: "RELEASED", label: "Complete", icon: PackageCheck },
] as const;

export function OrderStatusTimeline({ status }: { status: string }) {
  const terminal = ["CANCELLED", "REFUNDED", "DISPUTED"].includes(status);
  const activeIdx = STEPS.findIndex((s) => s.status === status);

  if (terminal) {
    return (
      <div className="rounded-card border border-card-border bg-surface p-4 text-center shadow-card">
        <p className="text-sm font-bold text-primary">
          Order {orderStatusLabel(status).toLowerCase()}
        </p>
      </div>
    );
  }

  return (
    <ol className="flex items-start rounded-card border border-card-border bg-surface px-1 py-5 shadow-card">
      {STEPS.map((step, i) => {
        const done = activeIdx >= i;
        const Icon = step.icon;
        return (
          <li
            key={step.status}
            aria-current={activeIdx === i ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center gap-2"
          >
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "absolute right-1/2 top-[19px] h-0.5 w-full",
                  done ? "bg-primary" : "bg-card-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex h-10 w-10 items-center justify-center rounded-full",
                done
                  ? "bg-primary text-surface"
                  : "border border-card-border bg-surface text-muted",
                activeIdx === i && "ring-4 ring-accent-soft",
              )}
            >
              <Icon className="h-4 w-4" />
            </span>
            <span
              className={cn(
                "text-center text-[11px] font-semibold",
                done ? "text-primary" : "text-muted",
              )}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
