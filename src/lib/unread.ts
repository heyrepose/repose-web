"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "./api-client";
import { useAuth } from "./hooks";

/** Unread chat messages across the most recent conversations. */
export function useUnreadMessages(): number {
  const { isAuthenticated } = useAuth();
  const { data = 0 } = useQuery({
    queryKey: ["conversations", "unread"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const rows = await apiFetch<Array<{ unreadCount: number }>>(
        "/conversations?limit=50",
      );
      return rows.reduce((total, c) => total + c.unreadCount, 0);
    },
    refetchInterval: 60_000,
  });
  return isAuthenticated ? data : 0;
}
