"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ShieldCheck } from "lucide-react";
import { useParams } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { ChatInput } from "@/components/chat/chat-input";
import {
  MessageBubble,
  TypingBubble,
  type DeliveryStatus,
} from "@/components/chat/message-bubble";
import { ThreadHeader } from "@/components/chat/thread-header";
import { LoadMore } from "@/components/ui/load-more";
import { LoadError } from "@/components/ui/loading";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api-client";
import {
  clockTime,
  dayLabel,
  useConversations,
  type ChatMessage,
} from "@/lib/chat";
import { useAuth } from "@/lib/hooks";
import { usePagedList } from "@/lib/paged";
import { getChatSocket } from "@/lib/socket";
import { useChatScroll } from "@/lib/use-chat-scroll";
import { cn } from "@/lib/utils";

type TypingEvent = { conversationId: string; userId: string };

/** A message on its way, shown before the server has it. */
type Outgoing = {
  key: string;
  body: string;
  createdAt: string;
  failed: boolean;
};

type Item = {
  key: string;
  body: string;
  mine: boolean;
  sent: Date;
  status?: DeliveryStatus;
  retry?: () => void;
};

const TYPING_IDLE_MS = 2000;
/** While typing goes on, say so again this often... */
const TYPING_REPEAT_MS = 3000;
/** ...so silence this long means the other person has gone. */
const TYPING_EXPIRY_MS = 6000;
/** Messages closer together than this, from one person, read as one group. */
const GROUP_GAP_MS = 5 * 60_000;

const QUICK_REPLIES = {
  buyer: [
    "Hi! Is this still available?",
    "Could you share the measurements?",
    "Are there any marks or signs of wear?",
  ],
  seller: [
    "Yes, it's still available.",
    "Happy to answer any questions.",
    "Thanks for your interest!",
  ],
};

function sameGroup(a: Item, b: Item): boolean {
  return (
    a.mine === b.mine &&
    a.sent.toDateString() === b.sent.toDateString() &&
    b.sent.getTime() - a.sent.getTime() < GROUP_GAP_MS
  );
}

export default function ConversationPage() {
  const { conversationId } = useParams<{ conversationId: string }>();
  // A fresh thread for each conversation: drafts and scroll don't carry over.
  return <Thread key={conversationId} conversationId={conversationId} />;
}

function Thread({ conversationId }: { conversationId: string }) {
  const { user } = useAuth();
  const [body, setBody] = useState("");
  const [outgoing, setOutgoing] = useState<Outgoing[]>([]);
  const [otherTyping, setOtherTyping] = useState(false);
  const typingTimer = useRef<number>(undefined);
  const typingSentAt = useRef(0);
  const [visible, setVisible] = useState(true);
  const queryClient = useQueryClient();

  const { data: conversations } = useConversations();
  const meta = conversations?.find((c) => c.id === conversationId);
  const isSeller = Boolean(user?.id && meta?.listing?.sellerId === user.id);

  const thread = usePagedList<ChatMessage>(
    ["messages", conversationId],
    `/conversations/${conversationId}/messages?limit=50`,
  );
  // The API returns newest first; a chat reads oldest to newest.
  const messages = [...thread.items].reverse();
  const newest = messages[messages.length - 1];
  const hasUnread = messages.some((m) => m.senderId !== user?.id && !m.readAt);

  const items: Item[] = [
    ...messages.map((m) => {
      const mine = m.senderId === user?.id;
      return {
        key: m.id,
        body: m.body ?? "Attachment",
        mine,
        sent: new Date(m.createdAt),
        status: mine
          ? ((m.readAt ? "read" : "sent") as DeliveryStatus)
          : undefined,
      };
    }),
    ...outgoing.map((o) => ({
      key: o.key,
      body: o.body,
      mine: true,
      sent: new Date(o.createdAt),
      status: (o.failed ? "failed" : "sending") as DeliveryStatus,
      retry: () => deliver(o),
    })),
  ];
  const lastItem = items[items.length - 1];

  const scroll = useChatScroll({
    oldestId: items[0]?.key,
    newestId: lastItem?.key,
    newestIsMine: Boolean(lastItem?.mine),
    typing: otherTyping,
  });

  const markRead = useMutation({
    mutationFn: () =>
      apiFetch(`/conversations/${conversationId}/read`, { method: "PATCH" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["messages", conversationId],
      });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
      void queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
  const { mutate: markReadNow } = markRead;
  const markedUpTo = useRef<string>(undefined);

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Opening the thread (or receiving a message while it is open) reads it.
  // One attempt per newest message, so a stale reply can't cause a request loop.
  useEffect(() => {
    if (!user || !hasUnread || !newest) return;
    if (markedUpTo.current === newest.id) return;
    if (!visible) return;
    markedUpTo.current = newest.id;
    markReadNow();
  }, [user, hasUnread, newest, markReadNow, visible]);

  useEffect(() => {
    const socket = getChatSocket();
    if (!socket) return;
    let expiry: number | undefined;
    const arrived = (m: { conversationId: string }) => {
      if (m.conversationId === conversationId) setOtherTyping(false);
    };
    const refresh = () => {
      void queryClient.invalidateQueries({
        queryKey: ["messages", conversationId],
      });
    };
    // Typing and read receipts are sent to the conversation room.
    const join = () =>
      socket.emit("conversation:subscribe", { conversationId });
    const typing = (on: boolean) => (e: TypingEvent) => {
      if (e.conversationId !== conversationId) return;
      window.clearTimeout(expiry);
      setOtherTyping(on);
      if (on) {
        expiry = window.setTimeout(
          () => setOtherTyping(false),
          TYPING_EXPIRY_MS,
        );
      }
    };
    const started = typing(true);
    const stopped = typing(false);
    join();
    socket.on("connect", join);
    socket.on("message:new", arrived);
    socket.on("message:read_ack", refresh);
    socket.on("typing:start", started);
    socket.on("typing:stop", stopped);
    return () => {
      socket.off("connect", join);
      window.clearTimeout(expiry);
      socket.off("message:new", arrived);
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
    const now = Date.now();
    if (!typingTimer.current || now - typingSentAt.current > TYPING_REPEAT_MS) {
      typingSentAt.current = now;
      getChatSocket()?.emit("typing:start", { conversationId });
    }
    window.clearTimeout(typingTimer.current);
    typingTimer.current = window.setTimeout(stopTyping, TYPING_IDLE_MS);
  }

  async function deliver(message: Outgoing) {
    const mark = (failed: boolean) =>
      setOutgoing((list) =>
        list.map((o) => (o.key === message.key ? { ...o, failed } : o)),
      );
    mark(false);
    try {
      await apiFetch(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: message.body }),
      });
    } catch {
      mark(true);
      return;
    }
    // Wait for the saved copy before dropping the temporary one.
    await queryClient.invalidateQueries({
      queryKey: ["messages", conversationId],
    });
    setOutgoing((list) => list.filter((o) => o.key !== message.key));
    void queryClient.invalidateQueries({ queryKey: ["conversations"] });
  }

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const message: Outgoing = {
      key: `outgoing-${Date.now()}-${Math.random()}`,
      body: trimmed,
      createdAt: new Date().toISOString(),
      failed: false,
    };
    setOutgoing((list) => [...list, message]);
    setBody("");
    stopTyping();
    void deliver(message);
  }

  const name = meta?.otherUser.username ?? "They";
  const loaded = !thread.isLoading && !thread.error;
  // Openers only: gone once you've written, or when the item can't be bought.
  const suggest =
    loaded &&
    !body &&
    meta?.listing?.status === "ACTIVE" &&
    !items.some((item) => item.mine) &&
    (!isSeller || items.length > 0)
      ? QUICK_REPLIES[isSeller ? "seller" : "buyer"]
      : [];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <ThreadHeader
        conversation={meta}
        typing={otherTyping}
        isSeller={isSeller}
      />

      <div className="relative min-h-0 flex-1">
        <div
          ref={scroll.ref}
          onScroll={scroll.onScroll}
          className="absolute inset-0 overflow-y-auto overscroll-contain px-3 py-4 md:px-5"
          role="log"
          aria-label="Messages"
        >
          {thread.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : thread.error ? (
            <LoadError
              message="Could not load this conversation."
              onRetry={thread.refetch}
            />
          ) : (
            <div className="flex min-h-full flex-col justify-end">
              {thread.hasNextPage ? (
                <LoadMore list={thread} label="Load earlier messages" />
              ) : (
                <p className="mx-auto mb-3 flex max-w-sm items-start gap-2 rounded-card bg-tint px-3 py-2 text-xs text-text">
                  <ShieldCheck
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    aria-hidden
                  />
                  Pay only through Repose checkout, and never share codes or
                  card details here.
                </p>
              )}
              {!items.length ? (
                <p className="py-6 text-center text-sm text-muted">
                  Say hello to start the conversation.
                </p>
              ) : null}
              {items.map((item, i) => {
                const previous = items[i - 1];
                const next = items[i + 1];
                const newDay =
                  !previous ||
                  previous.sent.toDateString() !== item.sent.toDateString();
                const startsGroup = !previous || !sameGroup(previous, item);
                return (
                  <Fragment key={item.key}>
                    {newDay ? (
                      <p className="my-3 self-center rounded-pill border border-card-border bg-surface px-3 py-1 text-[11px] font-semibold text-muted">
                        {dayLabel(item.sent)}
                      </p>
                    ) : null}
                    <div className={cn(startsGroup ? "mt-3" : "mt-0.5")}>
                      <MessageBubble
                        body={item.body}
                        mine={item.mine}
                        time={clockTime(item.sent)}
                        status={item.status}
                        endsGroup={!next || !sameGroup(item, next)}
                        onRetry={item.retry}
                      />
                    </div>
                  </Fragment>
                );
              })}
              {otherTyping ? (
                <div className="mt-3">
                  <TypingBubble name={name} />
                </div>
              ) : null}
            </div>
          )}
        </div>
        {!scroll.atBottom ? (
          <button
            type="button"
            onClick={() => scroll.scrollToBottom("smooth")}
            className="absolute bottom-3 right-3 flex h-11 min-w-[44px] items-center justify-center gap-2 rounded-pill border border-card-border bg-surface px-3 text-xs font-bold text-primary shadow-card"
            aria-label={
              scroll.hasNew ? "Go to new messages" : "Go to latest message"
            }
          >
            {scroll.hasNew ? "New messages" : null}
            <ArrowDown className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>

      <div className="shrink-0 border-t border-card-border bg-surface px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-4">
        {suggest.length ? (
          <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto">
            {suggest.map((text) => (
              <button
                key={text}
                type="button"
                onClick={() => onType(text)}
                className="min-h-[44px] shrink-0 rounded-pill border border-primary px-4 text-xs font-semibold text-primary hover:bg-accent-soft"
              >
                {text}
              </button>
            ))}
          </div>
        ) : null}
        <ChatInput value={body} onChange={onType} onSubmit={() => send(body)} />
      </div>
    </div>
  );
}
