import { Button } from "@/components/ui/button";
import { ProductCardSkeleton, Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

/** Waiting state for a whole page or form. */
export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
      <Spinner />
      {label ? <p className="text-sm text-muted">{label}</p> : null}
    </div>
  );
}

/** Placeholder for a list of rows: orders, messages, notifications. */
export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  );
}

/** Placeholder for a product grid. */
export function GridSkeleton({ items = 8 }: { items?: number }) {
  return (
    <div
      className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4 2xl:grid-cols-5"
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: items }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

/** A request that failed, with a way to try again. */
export function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center gap-3 rounded-card border border-card-border bg-surface px-6 py-10 text-center"
      role="alert"
    >
      <p className="text-sm text-muted">{message}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
