import { ListSkeleton } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";

/** Shown while a signed-in page loads. */
export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <Skeleton className="h-9 w-56" />
      <ListSkeleton rows={4} />
    </div>
  );
}
