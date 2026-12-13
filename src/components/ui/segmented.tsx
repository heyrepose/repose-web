"use client";

import { cn } from "@/lib/utils";

/** Pill-shaped single-choice tabs. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
  size = "default",
}: {
  value: T;
  options: ReadonlyArray<{ value: T; label: string }>;
  onChange: (next: T) => void;
  label: string;
  className?: string;
  size?: "default" | "sm";
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "flex gap-1 rounded-pill border border-card-border bg-surface p-1",
        className,
      )}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex-1 whitespace-nowrap rounded-pill px-4 font-semibold transition-colors",
            size === "sm" ? "min-h-[36px] text-[13px]" : "min-h-[44px] text-sm",
            value === o.value
              ? "bg-primary text-surface"
              : "text-muted hover:text-primary",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
