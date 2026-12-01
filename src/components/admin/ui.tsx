"use client";

import {
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { LoadError } from "@/components/ui/loading";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_PAGE_SIZE, type useAdminList } from "@/lib/use-admin-list";
import { cn } from "@/lib/utils";

export const FIELD =
  "min-h-[44px] w-full min-w-0 rounded-[8px] border border-card-border bg-surface px-3 text-base outline-none focus:border-primary focus:ring-2 focus:ring-accent-soft md:text-sm";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

export type Tile = { value: string; label: string; count?: number };

/** Counts that double as filters. */
export function StatTiles({
  tiles,
  active,
  onSelect,
}: {
  tiles: Tile[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-[repeat(auto-fit,minmax(130px,1fr))]">
      {tiles.map((tile) => {
        const chosen = active === tile.value;
        return (
          <button
            key={tile.value || "all"}
            type="button"
            aria-pressed={chosen}
            onClick={() => onSelect(tile.value)}
            className={cn(
              "min-w-0 rounded-card border-2 p-3 text-left transition-colors",
              chosen
                ? "border-primary bg-accent-soft"
                : "border-card-border bg-surface hover:border-primary",
            )}
          >
            <span className="block truncate text-xs font-semibold text-muted">
              {tile.label}
            </span>
            <span className="mt-1 block text-2xl font-bold tabular-nums text-primary">
              {tile.count ?? "–"}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="tablist"
      className="no-scrollbar flex gap-1 overflow-x-auto border-b border-card-border"
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "min-h-[44px] shrink-0 border-b-2 px-3 text-sm font-semibold",
            value === tab.value
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-text",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

type Tone = "good" | "strong" | "alert" | "quiet";

const TONES: Record<Tone, string> = {
  good: "border-accent-soft bg-accent-soft text-primary",
  strong: "border-primary bg-primary text-surface",
  alert: "border-text bg-text text-surface",
  quiet: "border-card-border bg-surface text-muted",
};

const STATUS_TONES: Record<string, Tone> = {
  ACTIVE: "good",
  VISIBLE: "good",
  RELEASED: "strong",
  PAID_HELD: "good",
  SHIPPED: "good",
  DELIVERED: "good",
  SOLD: "strong",
  DISPUTED: "alert",
  FLAGGED: "alert",
  BANNED: "alert",
  SUSPENDED: "alert",
};

export function StatusBadge({
  status,
  label,
  tone,
}: {
  status: string;
  label?: string;
  tone?: Tone;
}) {
  const words = status.replace(/_/g, " ").toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-pill border px-2.5 py-0.5 text-[11px] font-bold",
        TONES[tone ?? STATUS_TONES[status] ?? "quiet"],
      )}
    >
      {label ?? words.charAt(0).toUpperCase() + words.slice(1)}
    </span>
  );
}

export function SearchField({
  placeholder,
  onSearch,
  initial = "",
}: {
  placeholder: string;
  onSearch: (value: string) => void;
  initial?: string;
}) {
  const [text, setText] = useState(initial);
  const search = useRef(onSearch);
  search.current = onSearch;
  const sent = useRef(initial);

  // Search shortly after typing stops.
  useEffect(() => {
    if (text.trim() === sent.current) return;
    const timer = window.setTimeout(() => {
      sent.current = text.trim();
      search.current(sent.current);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [text]);

  function submit(e: FormEvent) {
    e.preventDefault();
    sent.current = text.trim();
    onSearch(sent.current);
  }

  return (
    <form onSubmit={submit} role="search" className="relative sm:col-span-2">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        aria-hidden
      />
      <input
        value={text}
        maxLength={100}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(FIELD, "pl-9")}
      />
    </form>
  );
}

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
};

export type RowAction = { label: string; onSelect: () => void };

/** The ⋯ menu at the end of a row. */
function RowMenu({ actions, label }: { actions: RowAction[]; label: string }) {
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!at) return;
    const close = () => setAt(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    // Deferred, so the click that opened the menu doesn't close it.
    const timer = window.setTimeout(
      () => document.addEventListener("click", close),
    );
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
    };
  }, [at]);

  if (!actions.length) return null;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={Boolean(at)}
        onClick={(e) => {
          e.stopPropagation();
          const box = e.currentTarget.getBoundingClientRect();
          // Open upwards near the bottom of the screen.
          const height = actions.length * 40 + 8;
          const top =
            box.bottom + height > window.innerHeight
              ? box.top - height - 4
              : box.bottom + 4;
          setAt(at ? null : { top, right: window.innerWidth - box.right });
        }}
        className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-card-border hover:border-primary"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {at
        ? createPortal(
            <div
              role="menu"
              style={{ top: at.top, right: at.right }}
              className="fixed z-[55] min-w-[180px] rounded-[8px] border border-card-border bg-surface py-1 shadow-[0_12px_32px_rgba(0,0,0,0.14)]"
            >
              {actions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAt(null);
                    action.onSelect();
                  }}
                  className="block min-h-[40px] w-full px-4 text-left text-sm hover:bg-accent-soft"
                >
                  {action.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

type ListState = ReturnType<typeof useAdminList>;

/** Table state for a list that arrives whole, so it has a single page. */
export function singlePage<T>(query: {
  data?: T[];
  isLoading: boolean;
  error: unknown;
  refetch: () => unknown;
}) {
  return {
    rows: query.data ?? [],
    counts: undefined,
    isLoading: query.isLoading,
    isRefreshing: false,
    error: query.error as Error | null,
    refetch: () => void query.refetch(),
    page: 1,
    hasPrevious: false,
    hasNext: false,
    previous: () => undefined,
    next: () => undefined,
  };
}

/**
 * The table every admin list uses: title and count, filters, numbered rows, a
 * row menu, and Previous/Next.
 */
export function DataTable<T>({
  title,
  total,
  filters,
  onReset,
  list,
  columns,
  rowKey,
  onRowClick,
  actions,
  empty = "Nothing found.",
}: {
  title: string;
  total?: number;
  filters?: ReactNode;
  /** Given only while a filter is set. */
  onReset?: () => void;
  list: Omit<ListState, "rows"> & { rows: T[] };
  columns: Column<T>[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => RowAction[];
  empty?: string;
}) {
  const span = columns.length + 1 + (actions ? 1 : 0);

  return (
    <section className="overflow-hidden rounded-card border border-card-border bg-surface shadow-card">
      <div className="flex items-center justify-between gap-3 border-b border-card-border bg-tint px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          {title}
          {total !== undefined ? (
            <span className="rounded-pill bg-surface px-2 py-0.5 text-xs font-semibold">
              {total}
            </span>
          ) : null}
        </h2>
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="min-h-[36px] text-xs font-bold text-primary hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>
      {filters ? (
        <div className="grid gap-3 border-b border-card-border bg-tint px-4 py-3 sm:grid-cols-2 xl:grid-cols-4">
          {filters}
        </div>
      ) : null}

      {list.error && !list.rows.length ? (
        <div className="p-4">
          <LoadError message="Could not load this list." onRetry={list.refetch} />
        </div>
      ) : (
        // Positioned, so hidden labels inside scroll with the table.
        <div className="relative overflow-x-auto">
          <table
            className={cn(
              "w-full text-left text-sm",
              list.isRefreshing && "opacity-60",
            )}
            aria-busy={list.isLoading || list.isRefreshing}
          >
            <thead>
              <tr className="border-b border-card-border text-[11px] uppercase tracking-wider text-muted">
                <th scope="col" className="w-12 px-4 py-2.5 font-bold">
                  #
                </th>
                {columns.map((column) => (
                  <th
                    key={column.header}
                    scope="col"
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 font-bold",
                      column.className,
                    )}
                  >
                    {column.header}
                  </th>
                ))}
                {actions ? (
                  <th scope="col" className="w-14 px-3 py-2.5">
                    <span className="sr-only">Actions</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {list.isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-card-border">
                    <td colSpan={span} className="px-4 py-3">
                      <Skeleton className="h-6 w-full" />
                    </td>
                  </tr>
                ))
              ) : !list.rows.length ? (
                <tr>
                  <td
                    colSpan={span}
                    className="px-4 py-12 text-center text-muted"
                  >
                    {empty}
                  </td>
                </tr>
              ) : (
                list.rows.map((row, i) => (
                  <tr
                    key={rowKey(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    onKeyDown={
                      onRowClick
                        ? (e) => {
                            if (
                              e.key === "Enter" &&
                              e.target === e.currentTarget
                            ) {
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    tabIndex={onRowClick ? 0 : undefined}
                    className={cn(
                      "border-b border-card-border last:border-0",
                      onRowClick && "cursor-pointer hover:bg-tint",
                    )}
                  >
                    <td className="px-4 py-2.5 text-xs tabular-nums text-muted">
                      {(list.page - 1) * ADMIN_PAGE_SIZE + i + 1}
                    </td>
                    {columns.map((column) => (
                      <td
                        key={column.header}
                        className={cn("px-3 py-2.5", column.className)}
                      >
                        {column.cell(row)}
                      </td>
                    ))}
                    {actions ? (
                      <td
                        className="px-3 py-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <RowMenu actions={actions(row)} label="Row actions" />
                      </td>
                    ) : null}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {list.hasPrevious || list.hasNext ? (
        <nav
          aria-label="Pages"
          className="flex items-center justify-center gap-3 border-t border-card-border bg-tint px-4 py-3"
        >
          <Button
            size="sm"
            variant="outline"
            disabled={!list.hasPrevious}
            onClick={list.previous}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
            Previous
          </Button>
          <span className="text-xs font-semibold" role="status">
            Page {list.page}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={!list.hasNext}
            onClick={list.next}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        </nav>
      ) : null}
    </section>
  );
}

/** Detail or form panel that slides in from the right. */
export function SidePanel({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      side="right"
      footer={footer}
      className="max-w-xl"
    >
      {children}
    </Sheet>
  );
}

/** Label and value rows; empty values are left out. */
export function Facts({
  rows,
}: {
  rows: Array<[string, ReactNode | null | undefined]>;
}) {
  return (
    <dl className="text-sm">
      {rows
        .filter(([, value]) => value !== null && value !== undefined && value !== "")
        .map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 border-b border-card-border py-2 last:border-0"
          >
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 break-words text-right font-medium">
              {value}
            </dd>
          </div>
        ))}
    </dl>
  );
}

export function Card({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-card border border-card-border bg-surface p-4",
        className,
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A labelled form control with its error underneath. */
export function Field({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {error ? (
        <span className="text-xs font-semibold" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}
