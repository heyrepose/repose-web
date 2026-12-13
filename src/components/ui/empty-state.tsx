import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-[20px] border border-dashed border-card-border bg-surface px-6 py-16 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="mb-1 flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-primary [&_svg]:h-7 [&_svg]:w-7">
          {icon}
        </div>
      ) : (
        <div className="h-px w-16 bg-card-border" aria-hidden />
      )}
      <h3 className="text-xl font-semibold tracking-tight text-text">{title}</h3>
      {description ? (
        <p className="max-w-sm text-sm leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
