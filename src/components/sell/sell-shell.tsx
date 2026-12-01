import { Check } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SELL_STEPS } from "@/lib/sell";
import { cn } from "@/lib/utils";

/** Where you are in the five steps. Finished steps can be reopened. */
function Progress({ step, listingId }: { step: number; listingId?: string }) {
  return (
    <nav aria-label="Selling progress">
      <ol className="flex items-start">
        {SELL_STEPS.map((item, i) => {
          const number = i + 1;
          const done = number < step;
          const current = number === step;
          const href =
            done && listingId && item.path
              ? `/sell/${listingId}/${item.path}`
              : null;
          const content = (
            <>
              <span
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold",
                  done && "border-primary bg-primary text-surface",
                  current && "border-primary bg-accent-soft text-primary",
                  !done && !current && "border-card-border bg-surface text-muted",
                )}
              >
                {done ? (
                  <Check className="h-4 w-4" strokeWidth={3} aria-hidden />
                ) : (
                  number
                )}
              </span>
              <span
                className={cn(
                  "text-[11px]",
                  current ? "font-bold text-primary" : "text-muted",
                )}
              >
                {item.label}
                {done ? <span className="sr-only"> (done)</span> : null}
              </span>
            </>
          );
          const inner = "flex min-w-[44px] flex-col items-center gap-1";
          return (
            <li
              key={item.label}
              aria-current={current ? "step" : undefined}
              className="relative flex flex-1 justify-center"
            >
              {i > 0 ? (
                <span
                  className={cn(
                    "absolute right-[calc(50%+1.25rem)] top-4 h-0.5 w-[calc(100%-2.5rem)]",
                    number <= step ? "bg-primary" : "bg-card-border",
                  )}
                  aria-hidden
                />
              ) : null}
              {href ? (
                <Link href={href} className={inner}>
                  {content}
                </Link>
              ) : (
                <span className={inner}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Shared frame for every selling step: progress, heading, help and actions. */
export function SellShell({
  step,
  listingId,
  title,
  description,
  aside,
  actions,
  actionsBeside,
  wide,
  children,
}: {
  step: number;
  listingId?: string;
  title: string;
  description: string;
  /** Help beside the form on wide screens, below it on phones. */
  aside?: ReactNode;
  /** The Back and Continue row, kept within reach at the bottom. */
  actions?: ReactNode;
  /** On wide screens, put the actions at the top of the side panel instead. */
  actionsBeside?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("mx-auto", wide ? "max-w-6xl" : "max-w-4xl")}>
      <div className="mx-auto max-w-lg">
        <Progress step={step} listingId={listingId} />
      </div>
      <header className="mt-5">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </header>

      <div
        className={cn(
          "mt-4 flex flex-col gap-4 lg:grid lg:items-start lg:gap-8",
          aside &&
            (wide
              ? "lg:grid-cols-[minmax(0,1fr)_360px]"
              : "lg:grid-cols-[minmax(0,1fr)_280px]"),
        )}
      >
        <div className="min-w-0">{children}</div>
        {aside ? (
          <aside className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--app-header-height,8rem)+1rem)] lg:max-h-[calc(100dvh-var(--app-header-height,8rem)-2rem)] lg:overflow-y-auto">
            {actionsBeside && actions ? (
              <div className="hidden shrink-0 rounded-card border border-card-border bg-surface p-3 lg:block">
                {actions}
              </div>
            ) : null}
            {aside}
          </aside>
        ) : null}
      </div>

      {actions ? (
        // Clear of the phone's bottom bar and its raised Sell button.
        <div
          className={cn(
            "sticky bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-20 mt-6 flex gap-3 rounded-card border border-card-border bg-surface p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] md:bottom-4",
            actionsBeside && "lg:hidden",
          )}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}

/** A titled help box for the aside. */
export function SellTip({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-card border border-card-border bg-tint p-4 text-sm">
      <h2 className="font-bold text-primary">{title}</h2>
      <div className="mt-2 flex flex-col gap-2 text-text [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}

/** Price, commission and what the seller receives. */
export function EarningsSummary({
  amounts,
}: {
  amounts: { price: number; commission: number; seller: number } | null;
}) {
  const money = (n: number) => `AED ${n.toFixed(2)}`;
  return (
    <div
      className="rounded-card border border-card-border bg-surface p-4 text-sm"
      role="status"
    >
      <h2 className="font-bold">What you earn</h2>
      {amounts ? (
        <dl className="mt-3 flex flex-col gap-2 tabular-nums">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Buyer pays</dt>
            <dd>{money(amounts.price)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Commission (10%)</dt>
            <dd>− {money(amounts.commission)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-card-border pt-2 text-base font-bold text-primary">
            <dt>You receive</dt>
            <dd>{money(amounts.seller)}</dd>
          </div>
        </dl>
      ) : (
        <p className="mt-2 text-muted">Enter a price to see your earnings.</p>
      )}
      <p className="mt-3 text-xs text-muted">
        Commission is only taken when your item sells.
      </p>
    </div>
  );
}
