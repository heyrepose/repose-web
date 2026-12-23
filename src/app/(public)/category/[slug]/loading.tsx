import { GridSkeleton } from "@/components/ui/loading";
import { ResultsHeaderSkeleton } from "@/components/ui/page-skeletons";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <ResultsHeaderSkeleton />
      <GridSkeleton items={8} />
    </div>
  );
}
