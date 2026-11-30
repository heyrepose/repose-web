"use client";

import { cn } from "@/lib/utils";

export function MessageBubble({
  body,
  mine,
  time,
  read,
}: {
  body: string;
  mine: boolean;
  /** Already formatted, e.g. "14:05". */
  time?: string;
  /** Only shown on your own messages. */
  read?: boolean;
}) {
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[80%] whitespace-pre-wrap break-words rounded-[16px] px-3.5 py-2.5 text-sm leading-relaxed",
          mine
            ? "rounded-ee-sm bg-primary text-surface"
            : "rounded-es-sm bg-accent-soft text-text",
        )}
      >
        {body}
      </div>
      {time ? (
        <span className="mt-0.5 px-1 text-[10px] text-muted">
          {time}
          {mine && read ? " · Read" : ""}
        </span>
      ) : null}
    </div>
  );
}
