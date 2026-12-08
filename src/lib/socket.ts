"use client";

import { io, type Socket } from "socket.io-client";
import { refreshSession } from "./api-client";
import { useAuthStore } from "./auth-store";

const SOCKET_URL = process.env.SOCKET_URL ?? "http://localhost:4000";

/** At most one token refresh this often when the server keeps turning us away. */
const RETRY_GAP_MS = 30_000;

let socket: Socket | null = null;
let retry: number | undefined;
let lastTry = 0;

/**
 * Socket.IO retries network drops itself, but not when the server refuses or
 * closes the connection (usually an expired token). Get a new one and return.
 */
function recover(dropped: Socket): void {
  if (retry !== undefined) return;
  retry = window.setTimeout(
    async () => {
      retry = undefined;
      lastTry = Date.now();
      if (socket !== dropped) return;
      // A rejected refresh signs the user out, which clears `socket`.
      if (await refreshSession()) {
        if (socket === dropped) dropped.connect();
      } else if (socket === dropped) {
        recover(dropped);
      }
    },
    Math.max(0, lastTry + RETRY_GAP_MS - Date.now()),
  );
}

/** The Socket.IO `/chat` client, created once per session. */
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

  const created = io(`${SOCKET_URL}/chat`, {
    // Read on every (re)connect so a refreshed access token is used.
    auth: (cb) => cb({ token: useAuthStore.getState().accessToken }),
    transports: ["websocket", "polling"],
    autoConnect: true,
  });
  created.on("connect_error", () => {
    if (!created.active) recover(created);
  });
  created.on("disconnect", (reason) => {
    if (reason === "io server disconnect") recover(created);
  });
  socket = created;

  return socket;
}

export function disconnectChatSocket(): void {
  window.clearTimeout(retry);
  retry = undefined;
  socket?.disconnect();
  socket = null;
}

// Never keep the previous account's connection after signing out.
useAuthStore.subscribe((state) => {
  if (!state.accessToken) disconnectChatSocket();
});
