import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
        {items.map((c, i) => (
          <li
            key={`${c.label}-${i}`}
            className="flex min-w-0 items-center gap-1"
          >
            {i > 0 ? (
              <ChevronRight className="h-3 w-3 shrink-0" aria-hidden />
            ) : null}
            {c.href ? (
              <Link href={c.href} className="py-2 hover:text-primary">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="line-clamp-1 py-2 text-text">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({
  title,
  subtitle,
  crumbs,
  action,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  crumbs?: Crumb[];
  action?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-1.5", className)}>
      {crumbs ? <Breadcrumbs items={crumbs} /> : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-text md:text-[36px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1.5 text-sm text-muted md:text-[15px]">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
    </header>
  );
}
