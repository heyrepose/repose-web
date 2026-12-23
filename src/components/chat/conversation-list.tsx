"use client";

import { ConversationRowsSkeleton } from "@/components/ui/page-skeletons";
import Image from "@/components/ui/image";
import Link from "next/link";
import { MessageCircle, Search } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@/components/chat/avatar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadError } from "@/components/ui/loading";
import { inboxTime, useConversations, type Conversation } from "@/lib/chat";
import { useAuth } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "buying", label: "Buying" },
  { value: "selling", label: "Selling" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

function matches(c: Conversation, filter: Filter, myId?: string) {
  if (filter === "unread") return c.unreadCount > 0;
  const selling = Boolean(myId) && c.listing?.sellerId === myId;
  if (filter === "selling") return selling;
  if (filter === "buying") return !selling;
  return true;
}

/** The inbox: search, filters and one row per conversation. */
export function ConversationList({
  activeId,
  embedded = false,
}: {
  activeId?: string;
  embedded?: boolean;
}) {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useConversations();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const all = data ?? [];
  const term = search.trim().toLowerCase();
  const rows = all.filter(
    (c) =>
      matches(c, filter, user?.id) &&
      (!term ||
        c.otherUser.username.toLowerCase().includes(term) ||
        (c.listing?.title ?? "").toLowerCase().includes(term)),
  );
  const unread = all.filter((c) => c.unreadCount > 0).length;

  return (
    <div className={cn("flex flex-col", !embedded && "min-h-0 flex-1")}>
      <div
        className={cn(
          "flex flex-col gap-3",
          embedded ? "pb-3" : "border-b border-card-border p-3",
        )}
      >
        {embedded ? null : <h1 className="text-xl font-bold">Messages</h1>}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="min-h-[44px] w-full rounded-pill border border-transparent bg-bg pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "min-h-[44px] shrink-0 rounded-pill border px-4 text-xs font-bold transition-colors",
                filter === f.value
                  ? "border-primary bg-primary text-surface"
                  : "border-transparent bg-bg text-muted hover:text-primary",
              )}
            >
              {f.label}
              {f.value === "unread" && unread ? ` (${unread})` : ""}
            </button>
          ))}
        </div>
      </div>

      <div className={cn(!embedded && "min-h-0 flex-1 overflow-y-auto")}>
        {isLoading ? (
          <ConversationRowsSkeleton />
        ) : error ? (
          <div className="p-3">
            <LoadError
              message="Could not load conversations."
              onRetry={() => void refetch()}
            />
          </div>
        ) : !all.length ? (
          <EmptyState
            title="No messages yet"
            description="Message a seller from any listing to start a chat."
            icon={<MessageCircle className="h-6 w-6" />}
            action={
              <Link href="/search">
                <Button>Browse listings</Button>
              </Link>
            }
          />
        ) : !rows.length ? (
          <p className="px-4 py-10 text-center text-sm text-muted">
            No conversations match.
          </p>
        ) : (
          <ul className="stagger">
            {rows.map((c) => (
              <li key={c.id}>
                <Row
                  conversation={c}
                  active={c.id === activeId}
                  myId={user?.id}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Row({
  conversation: c,
  active,
  myId,
}: {
  conversation: Conversation;
  active: boolean;
  myId?: string;
}) {
  const unread = c.unreadCount > 0;
  const last = c.lastMessage;
  const preview = !last
    ? "No messages yet"
    : `${last.senderId === myId ? "You: " : ""}${last.body ?? "Attachment"}`;

  return (
    <Link
      href={`/messages/${c.id}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex gap-3 border-b border-card-border px-3 py-3 transition-colors",
        active ? "bg-accent-soft" : "hover:bg-tint",
      )}
    >
      <span className="relative h-16 w-[52px] shrink-0">
        <span className="relative block h-full w-full overflow-hidden rounded-card bg-accent-soft">
          {c.listing?.mainImageUrl ? (
            <Image
              src={c.listing.mainImageUrl}
              alt=""
              fill
              sizes="52px"
              className="object-cover"
            />
          ) : null}
        </span>
        <Avatar
          name={c.otherUser.username}
          url={c.otherUser.avatarUrl}
          size={28}
          className="absolute -bottom-1.5 -right-2 ring-2 ring-surface"
        />
      </span>
      <span className="ml-1 min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span
            className={cn(
              "truncate text-sm",
              unread ? "font-bold" : "font-semibold",
            )}
          >
            {c.otherUser.username}
          </span>
          {last ? (
            <span
              className={cn(
                "shrink-0 text-[11px] tabular-nums",
                unread ? "font-bold text-primary" : "text-muted",
              )}
            >
              {inboxTime(new Date(last.createdAt))}
            </span>
          ) : null}
        </span>
        <span className="block truncate text-xs text-muted">
          {c.listing?.status === "SOLD" ? "Sold · " : ""}
          {c.listing?.title ?? "Listing"}
        </span>
        <span className="mt-1 flex items-center justify-between gap-2">
          <span
            className={cn(
              "truncate text-[13px]",
              unread ? "font-semibold text-text" : "text-muted",
            )}
          >
            {preview}
          </span>
          {unread ? (
            <span className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-surface">
              {c.unreadCount > 99 ? "99+" : c.unreadCount}
              <span className="sr-only"> unread</span>
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
