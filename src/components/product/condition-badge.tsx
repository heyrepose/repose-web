import type { ListingCondition } from "@repose/api-types";
import { CONDITION_BADGE, type ListingConditionKey } from "@repose/ui";
import { cn } from "@/lib/utils";

export const CONDITION_DESCRIPTION: Record<ListingConditionKey, string> = {
  NEW_WITH_TAGS: "Unworn with original tags attached.",
  NEW_WITHOUT_TAGS: "Unworn but missing original tags.",
  VERY_GOOD: "Lightly worn, minor signs of wear.",
  GOOD: "Regular wear, moderate signs of use.",
  SATISFACTORY: "Noticeable wear or minor flaws.",
};

/** Colours come from the shared in-palette mapping in `@repose/ui`. */
export function ConditionBadge({
  condition,
  className,
}: {
  condition: ListingCondition | string;
  className?: string;
}) {
  const key = (
    condition in CONDITION_BADGE ? condition : "GOOD"
  ) as ListingConditionKey;
  const style = CONDITION_BADGE[key];

  return (
    <span
      title={CONDITION_DESCRIPTION[key]}
      className={cn(
        "inline-flex w-fit items-center rounded-pill border px-2.5 py-1 text-[10px] font-bold uppercase leading-none tracking-wide",
        className,
      )}
      style={{
        backgroundColor: style.bg,
        color: style.fg,
        borderColor: style.border ?? style.bg,
      }}
    >
      {style.label}
    </span>
  );
}
