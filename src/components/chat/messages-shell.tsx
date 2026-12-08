"use client";

import { useParams } from "next/navigation";
import type { ReactNode } from "react";
import { ConversationList } from "@/components/chat/conversation-list";
import { cn } from "@/lib/utils";

/**
 * Inbox and thread side by side on wide screens. On phones the inbox is a page
 * of its own and an open thread covers the whole screen.
 */
export function MessagesShell({ children }: { children: ReactNode }) {
  const params = useParams<{ conversationId?: string }>();
  const activeId = params.conversationId;

  return (
    <div className="md:grid md:h-[calc(100dvh-var(--app-header-height,7rem)-4.75rem)] md:min-h-[480px] md:grid-cols-[320px_minmax(0,1fr)] md:overflow-hidden md:rounded-card md:border md:border-card-border md:bg-surface md:shadow-card lg:grid-cols-[360px_minmax(0,1fr)]">
      <aside
        aria-label="Conversations"
        className={cn(
          "min-h-0 flex-col md:flex md:border-r md:border-card-border",
          activeId
            ? "hidden"
            : "flex overflow-hidden rounded-card border border-card-border bg-surface md:rounded-none md:border-0 md:border-r",
        )}
      >
        <ConversationList activeId={activeId} />
      </aside>
      <section
        aria-label="Conversation"
        className={cn(
          "min-h-0 min-w-0 flex-col md:flex",
          activeId
            ? "fixed inset-0 z-[45] flex bg-surface md:static md:z-auto"
            : "hidden",
        )}
      >
        {children}
      </section>
    </div>
  );
}
