"use client";

import { Search } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadMore } from "@/components/ui/load-more";
import { ListSkeleton, LoadError } from "@/components/ui/loading";
import type { usePagedList } from "@/lib/paged";
import { cn } from "@/lib/utils";

/** Search box and status filter shared by the admin lists. */
export function AdminFilters<T extends string>({
  placeholder,
  statuses,
  status,
  onSearch,
  onStatus,
}: {
  placeholder: string;
  statuses: ReadonlyArray<{ value: T; label: string }>;
  status: T;
  onSearch: (q: string) => void;
  onStatus: (status: T) => void;
}) {
  const [text, setText] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch(text.trim());
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={submit} className="flex gap-2" role="search">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          maxLength={100}
          className="min-h-[48px] min-w-0 flex-1 rounded-pill border border-card-border bg-surface px-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft"
        />
        <Button type="submit" size="sm" className="shrink-0 gap-2">
          <Search className="h-4 w-4" aria-hidden />
          Search
        </Button>
      </form>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {statuses.map((s) => (
          <button
            key={s.value || "all"}
            type="button"
            aria-pressed={status === s.value}
            onClick={() => onStatus(s.value)}
            className={cn(
              "min-h-[44px] shrink-0 rounded-pill border px-4 text-xs font-bold",
              status === s.value
                ? "border-primary bg-accent-soft text-primary"
                : "border-card-border bg-surface text-muted",
            )}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Loading, failure, empty and paging states around an admin list. */
export function AdminResults<T>({
  list,
  emptyTitle,
  children,
}: {
  list: ReturnType<typeof usePagedList<T>>;
  emptyTitle: string;
  children: (item: T) => ReactNode;
}) {
  if (list.isLoading) return <ListSkeleton />;
  if (list.error) {
    return (
      <LoadError message="Could not load this list." onRetry={list.refetch} />
    );
  }
  if (!list.items.length) return <EmptyState title={emptyTitle} />;
  return (
    <>
      <ul className="flex flex-col gap-2">{list.items.map(children)}</ul>
      <LoadMore list={list} />
    </>
  );
}
