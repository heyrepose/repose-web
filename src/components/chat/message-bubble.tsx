"use client";

import { AlertCircle, Check, CheckCheck, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type DeliveryStatus = "sending" | "failed" | "sent" | "read";

const STATUS = {
  sending: { icon: Clock, label: "Sending" },
  sent: { icon: Check, label: "Sent" },
  read: { icon: CheckCheck, label: "Read" },
} as const;

export function MessageBubble({
  body,
  mine,
  time,
  status,
  endsGroup,
  onRetry,
}: {
  body: string;
  mine: boolean;
  /** Already formatted, e.g. "14:05". */
  time: string;
  /** Only given for your own messages. */
  status?: DeliveryStatus;
  /** The last of a run from one person: carries the tail and the time. */
  endsGroup: boolean;
  onRetry?: () => void;
}) {
  const failed = status === "failed";
  const shown = status && status !== "failed" ? STATUS[status] : null;
  const showMeta = endsGroup || failed || status === "sending";

  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      <div
        title={time}
        className={cn(
          "max-w-[82%] whitespace-pre-wrap break-words rounded-[18px] px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere] lg:max-w-[70%]",
          mine ? "bg-primary text-surface" : "bg-accent-soft text-text",
          endsGroup && (mine ? "rounded-ee-[4px]" : "rounded-es-[4px]"),
          (status === "sending" || failed) && "opacity-70",
        )}
      >
        {body}
      </div>
      {failed ? (
        <button
          type="button"
          onClick={onRetry}
          className="flex min-h-[44px] items-center gap-1.5 px-1 text-xs font-bold text-text underline underline-offset-2"
        >
          <AlertCircle className="h-4 w-4" aria-hidden />
          Not sent. Tap to try again
        </button>
      ) : showMeta ? (
        <span className="mt-1 flex items-center gap-1 px-1 text-[11px] text-muted">
          {time}
          {shown ? (
            <>
              <shown.icon
                className={cn(
                  "h-3.5 w-3.5",
                  status === "read" && "text-primary",
                )}
                aria-hidden
              />
              <span className={status === "read" ? "text-primary" : "sr-only"}>
                {shown.label}
              </span>
            </>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export function TypingBubble({ name }: { name: string }) {
  return (
    <div className="flex" role="status">
      <span className="flex items-center gap-1 rounded-[18px] rounded-es-[4px] bg-accent-soft px-4 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary"
            style={{ animationDelay: `${delay}ms` }}
            aria-hidden
          />
        ))}
        <span className="sr-only">{name} is typing</span>
      </span>
    </div>
  );
}
