"use client";

import { NotificationRowsSkeleton } from "@/components/ui/page-skeletons";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  MessageCircle,
  Package,
  Search,
  ShoppingBag,
  Tag,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api-client";
import { usePagedList } from "@/lib/paged";
import { Button } from "@/components/ui/button";
import { LoadMore } from "@/components/ui/load-more";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { LoadError } from "@/components/ui/loading";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown> | null;
  readAt?: string | null;
  isRead?: boolean;
  createdAt: string;
};

/** Picks an icon from what the notification points at. */
function iconFor(n: NotificationItem): LucideIcon {
  const d = n.data ?? {};
  if (typeof d.conversationId === "string") return MessageCircle;
  if (typeof d.orderId === "string") return Package;
  if (d.route === "my-listings") return Tag;
  if (d.route === "search") return Search;
  if (typeof d.listingId === "string") return ShoppingBag;
  return Bell;
}


export default function NotificationsPage() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const list = usePagedList<NotificationItem>(
    ["notifications"],
    "/notifications?limit=20",
  );
  const { items, meta, isLoading, error, refetch } = list;

  const markRead = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["notifications", "count"] });
    },
    onError: (e) => toast("Could not mark as read", "error", e),
  });

  const markAllRead = useMutation({
    mutationFn: () =>
      apiFetch("/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (e) => toast("Could not mark all as read", "error", e),
  });

  function hrefFor(n: NotificationItem): string | null {
    const d = n.data ?? {};
    if (d.route === "my-listings") return "/profile/listings";
    if (
      d.route === "search" &&
      typeof d.searchPath === "string" &&
      d.searchPath.startsWith("/search")
    )
      return d.searchPath;
    if (typeof d.orderId === "string") return `/orders/${d.orderId}`;
    if (typeof d.conversationId === "string")
      return `/messages/${d.conversationId}`;
    if (typeof d.listingId === "string") return `/listing/${d.listingId}`;
    return null;
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-tight md:text-[36px]">Notifications</h1>
          <p className="mt-1 text-sm text-muted">
            {typeof meta?.unreadCount === "number"
              ? `${meta.unreadCount} unread`
              : "Order updates, messages, and more"}
          </p>
        </div>
        {Number(meta?.unreadCount) > 0 ? (
          <Button
            variant="outline"
            size="sm"
            disabled={markAllRead.isPending}
            onClick={() => markAllRead.mutate()}
          >
            Mark all as read
          </Button>
        ) : null}
      </header>

      {isLoading ? (
        <NotificationRowsSkeleton />
      ) : error ? (
        <LoadError
          message="Could not load notifications."
          onRetry={refetch}
        />
      ) : !items.length ? (
        <EmptyState
          title="All quiet"
          description="You'll see order and message alerts here."
          icon={<Bell className="h-6 w-6" />}
        />
      ) : (
        <ul className="stagger overflow-hidden rounded-[16px] border border-card-border bg-surface">
                {items.map((n) => {
                  const unread = !(n.isRead || n.readAt);
                  const href = hrefFor(n);
                  const Icon = iconFor(n);
                  const content = (
                    <div
                      className={cn(
                        "flex items-start gap-3 px-3.5 py-2.5 transition-colors hover:bg-bg sm:px-4",
                        unread && "bg-tint",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                          unread
                            ? "bg-primary text-surface"
                            : "bg-accent-soft text-primary",
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            "line-clamp-1 text-sm",
                            unread ? "font-semibold" : "font-medium",
                          )}
                        >
                          {n.title}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">
                          {n.body}
                        </p>
                      </div>
                      {/* Date and unread dot sit at the end of the row */}
                      <div className="flex shrink-0 flex-col items-end gap-1.5 self-center pl-2 text-right">
                        <time
                          dateTime={n.createdAt}
                          className="whitespace-nowrap text-[11px] text-muted"
                        >
                          {new Date(n.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </time>
                        {unread ? (
                          <span
                            className="h-2 w-2 rounded-full bg-primary"
                            aria-label="Unread"
                          />
                        ) : null}
                      </div>
                    </div>
                  );

                  return (
                    <li
                      key={n.id}
                      className="border-b border-card-border last:border-b-0"
                    >
                      {href ? (
                        <Link
                          href={href}
                          onClick={() => {
                            if (unread) markRead.mutate(n.id);
                          }}
                          className="block"
                        >
                          {content}
                        </Link>
                      ) : (
                        <button
                          type="button"
                          className="w-full text-left"
                          onClick={() => {
                            if (unread) markRead.mutate(n.id);
                          }}
                        >
                          {content}
                        </button>
                      )}
                    </li>
                  );
                })}
        </ul>
      )}
      <LoadMore list={list} />
    </div>
  );
}

