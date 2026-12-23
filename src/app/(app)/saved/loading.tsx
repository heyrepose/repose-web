import { GridSkeleton } from "@/components/ui/loading";
import { PageHeaderSkeleton } from "@/components/ui/page-skeletons";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeaderSkeleton />
      <GridSkeleton items={8} />
    </div>
  );
}
