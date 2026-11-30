"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import { useAuth } from "@/lib/hooks";
import { usePagedList } from "@/lib/paged";
import { getChatSocket } from "@/lib/socket";
import { Spinner } from "@/components/ui/spinner";
import { LoadMore } from "@/components/ui/load-more";
import { useToast } from "@/components/ui/toast";
import { MessageBubble } from "@/components/chat/message-bubble";
import { ChatInput } from "@/components/chat/chat-input";

type Message = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  readAt?: string | null;
};

type ConversationMeta = {
  id: string;
  listing: {
    id: string;
    title: string;
    mainImageUrl?: string | null;
  } | null;
  otherUser: { id: string; username: string };
};

type TypingEvent = { conversationId: string; userId: string };

const TYPING_IDLE_MS = 2000;

function dayLabel(date: Date): string {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [body, setBody] = useState("");
  const [otherTyping, setOtherTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<number>();
  const queryClient = useQueryClient();

  const { data: conversations } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => apiFetch<ConversationMeta[]>("/conversations?limit=40"),
  });

  const meta = conversations?.find((c) => c.id === conversationId);

  const thread = usePagedList<Message>(
    ["messages", conversationId],
    `/conversations/${conversationId}/messages?limit=50`,
  );
  // The API returns newest first; a chat reads oldest to newest.
  const messages = [...thread.items].reverse();
  const newest = messages[messages.length - 1];
  const hasUnread = messages.some((m) => m.senderId !== user?.id && !m.readAt);

  const markRead = useMutation({
    mutationFn: () =>
      apiFetch(`/conversations/${conversationId}/read`, { method: "PATCH" }),
    // Stay pending until the refetch lands, so the effect below doesn't send it twice.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["messages", conversationId],
        }),
        queryClient.invalidateQueries({ queryKey: ["conversations"] }),
      ]),
  });
  const { mutate: markReadNow, isPending: markingRead } = markRead;

  // Opening the thread (or receiving a message while it is open) reads it.
  useEffect(() => {
    if (!user || !hasUnread || markingRead || markRead.isError) return;
    if (document.visibilityState !== "visible") return;
    markReadNow();
  }, [user, hasUnread, markingRead, markRead.isError, markReadNow, newest?.id]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return;
    const refresh = () => {
      void queryClient.invalidateQueries({
        queryKey: ["messages", conversationId],
      });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    };
    // Typing and read receipts are sent to the conversation room.
    const join = () =>
      socket.emit("conversation:subscribe", { conversationId });
    const typing = (on: boolean) => (e: TypingEvent) => {
      if (e.conversationId === conversationId) setOtherTyping(on);
    };
    const started = typing(true);
    const stopped = typing(false);
    join();
    socket.on("connect", join);
    socket.on("message:new", refresh);
    socket.on("message:read_ack", refresh);
    socket.on("typing:start", started);
    socket.on("typing:stop", stopped);
    return () => {
      socket.off("connect", join);
      socket.off("message:new", refresh);
      socket.off("message:read_ack", refresh);
      socket.off("typing:start", started);
      socket.off("typing:stop", stopped);
    };
  }, [conversationId, queryClient]);

  const stopTyping = useCallback(() => {
    if (!typingTimer.current) return;
    window.clearTimeout(typingTimer.current);
    typingTimer.current = undefined;
    getChatSocket()?.emit("typing:stop", { conversationId });
  }, [conversationId]);

  useEffect(() => stopTyping, [stopTyping]);

  function onType(value: string) {
    setBody(value);
    if (!value) return stopTyping();
    if (typingTimer.current) window.clearTimeout(typingTimer.current);
    else getChatSocket()?.emit("typing:start", { conversationId });
    typingTimer.current = window.setTimeout(stopTyping, TYPING_IDLE_MS);
  }

  // Follow new messages, but stay put when older ones are loaded above.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [newest?.id, otherTyping]);

  const send = useMutation({
    mutationFn: (text: string) =>
      apiFetch<Message>(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: text }),
      }),
    onSuccess: () => {
      setBody("");
      stopTyping();
      void queryClient.invalidateQueries({
        queryKey: ["messages", conversationId],
      });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
    onError: (e) => toast("Could not send message", "error", e),
  });

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] max-w-lg flex-col">
      {meta?.listing ? (
        <Link
          href={`/listing/${meta.listing.id}`}
          className="mb-3 flex items-center gap-3 rounded-card border border-card-border bg-surface p-2.5 shadow-card"
        >
          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-card bg-accent-soft">
            {meta.listing.mainImageUrl ? (
              <Image
                src={meta.listing.mainImageUrl}
                alt=""
                fill
                className="object-cover"
                sizes="40px"
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {meta.listing.title}
            </p>
            <p className="text-xs text-muted">@{meta.otherUser.username}</p>
          </div>
        </Link>
      ) : (
        <h1 className="mb-3 text-xl font-semibold">
          {meta ? `@${meta.otherUser.username}` : "Chat"}
        </h1>
      )}

      <div
        className="flex-1 space-y-2.5 overflow-y-auto rounded-card border border-card-border bg-surface p-3 shadow-card"
        aria-live="polite"
      >
        {thread.isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : thread.error ? (
          <p className="py-8 text-center text-sm text-muted">
            Could not load this conversation.
          </p>
        ) : !messages.length ? (
          <p className="py-8 text-center text-sm text-muted">
            Say hello to start the conversation.
          </p>
        ) : (
          <>
            <LoadMore list={thread} label="Load earlier messages" />
            {messages.map((m, i) => {
              const sent = new Date(m.createdAt);
              const previous = messages[i - 1];
              const newDay =
                !previous ||
                new Date(previous.createdAt).toDateString() !==
                  sent.toDateString();
              return (
                <Fragment key={m.id}>
                  {newDay ? (
                    <p className="py-1 text-center text-[11px] font-semibold text-muted">
                      {dayLabel(sent)}
                    </p>
                  ) : null}
                  <MessageBubble
                    body={m.body}
                    mine={m.senderId === user?.id}
                    time={sent.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    read={Boolean(m.readAt)}
                  />
                </Fragment>
              );
            })}
          </>
        )}
        {otherTyping ? (
          <p className="text-xs italic text-muted">
            {meta ? `@${meta.otherUser.username}` : "They"} is typing…
          </p>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <div className="mt-3 pb-[env(safe-area-inset-bottom)]">
        <ChatInput
          value={body}
          onChange={onType}
          disabled={send.isPending}
          onSubmit={() => {
            const text = body.trim();
            if (!text) return;
            send.mutate(text);
          }}
        />
      </div>
    </div>
  );
}
