import { cn } from "@/lib/utils";

/** Small number on a navigation icon. The parent must be positioned. */
export function CountBadge({
  count,
  className,
}: {
  count: number;
  className?: string;
}) {
  if (count <= 0) return null;
  return (
    <span
      className={cn(
        "absolute -right-1 -top-0.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-accent-soft px-1 text-[9px] font-bold text-primary shadow-sm",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
