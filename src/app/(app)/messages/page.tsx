import { MessagesSquare } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

/** The right-hand pane before a conversation is chosen (wide screens only). */
export default function MessagesPage() {
  return (
    <EmptyState
      className="h-full bg-tint"
      icon={<MessagesSquare className="h-6 w-6" />}
      title="Your messages"
      description="Choose a conversation to read it and reply."
    />
  );
}
