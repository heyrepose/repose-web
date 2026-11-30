"use client";

import { io, type Socket } from "socket.io-client";
import { useAuthStore } from "./auth-store";

const SOCKET_URL = process.env.SOCKET_URL ?? "http://localhost:4000";

let socket: Socket | null = null;

/** Optional Socket.IO `/chat` client. Creates once per session. */
export function getChatSocket(): Socket | null {
  if (typeof window === "undefined") return null;

  const token = useAuthStore.getState().accessToken;
  if (!token) return null;

  // One connection per session: a socket that is still connecting must be reused,
  // otherwise each caller opens another one.
  if (socket) {
    if (!socket.active) socket.connect();
    return socket;
  }

  socket = io(`${SOCKET_URL}/chat`, {
    // Read on every (re)connect so a refreshed access token is used.
    auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    transports: ["websocket", "polling"],
    autoConnect: true,
  });

  return socket;
}

export function disconnectChatSocket(): void {
  socket?.disconnect();
  socket = null;
}

// Never keep the previous account's connection after signing out.
useAuthStore.subscribe((state) => {
  if (!state.accessToken) disconnectChatSocket();
});
