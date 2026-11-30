import { cn } from "@/lib/utils";

const STATUS: Record<string, { label: string; className: string }> = {
  PENDING_PAYMENT: {
    label: "Awaiting payment",
    className: "border border-card-border bg-surface text-text",
  },
  PAID_HELD: { label: "Paid", className: "bg-accent-soft text-primary" },
  SHIPPED: { label: "Shipped", className: "bg-accent-soft text-primary" },
  DELIVERED: { label: "Delivered", className: "bg-primary text-surface" },
  RELEASED: { label: "Complete", className: "bg-primary text-surface" },
  CANCELLED: {
    label: "Cancelled",
    className: "border border-card-border bg-surface text-muted",
  },
  REFUNDED: {
    label: "Refunded",
    className: "border border-card-border bg-surface text-muted",
  },
  DISPUTED: { label: "Disputed", className: "bg-text text-surface" },
};

export function orderStatusLabel(status: string): string {
  return STATUS[status]?.label ?? status.replaceAll("_", " ").toLowerCase();
}

export function OrderStatusChip({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-pill px-3 py-1 text-[11px] font-bold uppercase tracking-wide",
        STATUS[status]?.className ?? "bg-accent-soft text-primary",
        className,
      )}
    >
      {orderStatusLabel(status)}
    </span>
  );
}

/** "20 Nov 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** "20 Nov, 12:49" */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
