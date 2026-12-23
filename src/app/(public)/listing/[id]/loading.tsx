import { Skeleton } from "@/components/ui/skeleton";

/** Matches the listing page: breadcrumb, then gallery (left) and details (right). */
export default function Loading() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Loading listing">
      <Skeleton className="h-4 w-64 max-w-full" />
      <div className="grid items-start gap-8 lg:grid-cols-[11fr_9fr] xl:gap-16">
        <div className="flex gap-3">
          <div className="hidden flex-col gap-2 md:flex">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/5] w-16 rounded-[10px]" />
            ))}
          </div>
          <Skeleton className="aspect-[4/5] w-full rounded-[14px]" />
        </div>
        <div className="flex flex-col gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-4/5" />
          <Skeleton className="h-8 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-7 w-28 rounded-pill" />
            <Skeleton className="h-7 w-16 rounded-pill" />
          </div>
          <Skeleton className="mt-2 h-[52px] w-full rounded-pill" />
          <Skeleton className="h-[52px] w-full rounded-pill" />
          <Skeleton className="mt-2 h-20 w-full rounded-[16px]" />
          <Skeleton className="h-16 w-full rounded-[16px]" />
        </div>
      </div>
    </div>
  );
}
