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
        "absolute -right-1 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-surface ring-2 ring-bg",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}
