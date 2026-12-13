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
      <div className="rounded-[24px] border border-card-border bg-surface p-6 text-center">
        <p className="text-base font-semibold text-primary">
          Order {orderStatusLabel(status).toLowerCase()}
        </p>
      </div>
    );
  }

  return (
    <ol className="flex items-start rounded-[24px] border border-card-border bg-surface px-2 py-6 md:px-6 md:py-8">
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
                  "absolute right-1/2 top-[19px] h-[3px] w-full rounded-full md:top-[23px]",
                  done ? "bg-primary" : "bg-card-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors md:h-12 md:w-12",
                done
                  ? "bg-primary text-surface"
                  : "border border-card-border bg-surface text-muted",
                activeIdx === i && "ring-4 ring-accent-soft",
              )}
            >
              <Icon className="h-4 w-4 md:h-5 md:w-5" />
            </span>
            <span
              className={cn(
                "text-center text-[11px] font-semibold md:text-[13px]",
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
