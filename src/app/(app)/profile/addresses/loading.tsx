import {
  AddressCardsSkeleton,
  PanelHeaderSkeleton,
} from "@/components/ui/page-skeletons";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <PanelHeaderSkeleton action />
      <AddressCardsSkeleton />
    </div>
  );
}
