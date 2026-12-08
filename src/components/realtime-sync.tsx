"use client";

import { useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useEffect } from "react";
import { useAuth } from "@/lib/hooks";
import { getChatSocket } from "@/lib/socket";

/**
 * Keeps a signed-in visitor connected on every page and reloads whatever a live
 * event has made out of date: badges, inbox, notifications and orders.
 */
export function RealtimeSync() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;
    const socket = getChatSocket();
    if (!socket) return;

    const reload = (...keys: QueryKey[]) => {
      for (const queryKey of keys) {
        void queryClient.invalidateQueries({ queryKey });
      }
    };
    const onMessage = (m: { conversationId: string }) =>
      reload(["conversations"], ["messages", m.conversationId]);
    const onNotification = () => reload(["notifications"]);
    const onOrder = (o: { orderId: string }) =>
      reload(["orders"], ["order", o.orderId], ["wallet"]);

    // Events sent while disconnected are gone, so a reconnect reloads.
    let connectedBefore = socket.connected;
    const onConnect = () => {
      if (connectedBefore) {
        reload(
          ["conversations"],
          ["messages"],
          ["notifications"],
          ["orders"],
          ["order"],
        );
      }
      connectedBefore = true;
    };

    socket.on("connect", onConnect);
    socket.on("message:new", onMessage);
    socket.on("notification:new", onNotification);
    socket.on("order:status_changed", onOrder);
    return () => {
      socket.off("connect", onConnect);
      socket.off("message:new", onMessage);
      socket.off("notification:new", onNotification);
      socket.off("order:status_changed", onOrder);
    };
  }, [isAuthenticated, queryClient]);

  return null;
}
