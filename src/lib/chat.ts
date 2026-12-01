"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { apiFetch } from "./api-client";
import { getChatSocket } from "./socket";

export type Conversation = {
  id: string;
  listing: {
    id: string;
    title: string | null;
    mainImageUrl?: string | null;
    priceAed?: string | null;
    status?: string;
    sellerId?: string;
  } | null;
  otherUser: { id: string; username: string; avatarUrl?: string | null };
  lastMessage?: {
    body: string | null;
    senderId?: string;
    createdAt: string;
  } | null;
  unreadCount: number;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  body: string | null;
  createdAt: string;
  readAt?: string | null;
};

/** The inbox, kept current while any chat screen is open. */
export function useConversations() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return;
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };
    socket.on("message:new", refresh);
    return () => {
      socket.off("message:new", refresh);
    };
  }, [queryClient]);

  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => apiFetch<Conversation[]>("/conversations?limit=50"),
  });
}

function daysAgo(date: Date): number {
  const midnight = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((midnight(new Date()) - midnight(date)) / 86_400_000);
}

export function clockTime(date: Date): string {
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Heading between days inside a thread. */
export function dayLabel(date: Date): string {
  const days = daysAgo(date);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}

/** Short time for an inbox row. */
export function inboxTime(date: Date): string {
  const days = daysAgo(date);
  if (days === 0) return clockTime(date);
  if (days === 1) return "Yesterday";
  if (days < 7) {
    return date.toLocaleDateString("en-GB", { weekday: "short" });
  }
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
