import { NotificationRowsSkeleton } from "@/components/ui/page-skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <div className="space-y-2">
        <Skeleton className="h-9 w-56 md:h-10" />
        <Skeleton className="h-4 w-44" />
      </div>
      <NotificationRowsSkeleton />
    </div>
  );
}
