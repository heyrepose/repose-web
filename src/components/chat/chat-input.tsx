"use client";

import { SendHorizontal } from "lucide-react";
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";

/** The API's limit for one message. */
const MAX_LENGTH = 4000;

/**
 * A box that grows with the message. With a keyboard, Enter sends and
 * Shift+Enter starts a new line; on touch screens Enter starts a new line.
 */
export function ChatInput({
  value,
  onChange,
  onSubmit,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${Math.min(box.scrollHeight + 2, 128)}px`;
  }, [value]);

  function handle(e: FormEvent) {
    e.preventDefault();
    onSubmit();
    ref.current?.focus();
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    e.preventDefault();
    onSubmit();
  }

  return (
    <form onSubmit={handle} className="flex items-end gap-2">
      <textarea
        ref={ref}
        rows={1}
        value={value}
        maxLength={MAX_LENGTH}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Write a message…"
        aria-label="Message"
        className="min-h-[48px] w-full min-w-0 flex-1 resize-none rounded-[24px] border border-card-border bg-surface px-4 py-3 text-base leading-snug outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft md:text-sm"
      />
      <Button
        type="submit"
        size="icon"
        disabled={!value.trim()}
        className="h-12 w-12 shrink-0"
        aria-label="Send"
      >
        <SendHorizontal className="h-5 w-5" />
      </Button>
    </form>
  );
}
