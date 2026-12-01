"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";
import {
  ConversationList,
  type ConversationItem,
} from "@/components/chat/conversation-list";
import { ListSkeleton, LoadError } from "@/components/ui/loading";

export default function MessagesPage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => apiFetch<ConversationItem[]>("/conversations?limit=40"),
  });

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold">Messages</h1>
      <div className="mt-4">
        {isLoading ? (
          <ListSkeleton />
        ) : error ? (
          <LoadError
          message="Could not load conversations."
          onRetry={() => void refetch()}
        />
        ) : (
          <ConversationList items={data ?? []} />
        )}
      </div>
    </div>
  );
}
