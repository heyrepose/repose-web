import { Skeleton, ProductCardSkeleton } from "@/components/ui/skeleton";

/**
 * Matches the home page: a full-bleed hero, a row of five category tiles, then the
 * new-arrivals grid. Other public pages without their own loading screen share it.
 */
export default function Loading() {
  return (
    <div className="flex flex-col" role="status" aria-label="Loading">
      <div className="relative left-1/2 -ml-[50vw] -mt-4 w-screen">
        <Skeleton className="h-[52vh] min-h-[320px] w-full rounded-none" />
      </div>
      <div className="mt-10 flex flex-col gap-10">
        <div className="no-scrollbar flex gap-3 overflow-hidden sm:grid sm:grid-cols-5 md:gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/5] w-32 shrink-0 rounded-[12px] sm:w-auto" />
          ))}
        </div>
        <div className="space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-40" />
            <Skeleton className="h-8 w-48" />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
