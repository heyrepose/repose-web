import { ConversationRowsSkeleton } from "@/components/ui/page-skeletons";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <ConversationRowsSkeleton />
    </div>
  );
}
